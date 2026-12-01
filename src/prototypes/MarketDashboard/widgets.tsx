import { useState, type ReactNode } from 'react';
import { Badge, Button, Card, Delta, Select, Stat, Table, Tabs, TextField, type TableColumn } from 'ds-playground';
import { LineChart, Sparkline } from './charts';
import {
  KPI_CURRENCIES,
  RANGES,
  convert,
  formatAmount,
  formatDate,
  formatRate,
  kpiChange,
  pair,
  trendTone,
  type ChartData,
  type ConverterData,
  type Kpi,
  type Loadable,
  type Mover,
  type Movers,
  type RateRow,
} from './data';
import styles from './MarketDashboard.module.css';

// Widgets only render props. Each one gets a Loadable<T> and shows
// loading / error / empty / ready accordingly. Every widget is a raised, full-width Card.

type StateProps = { onRetry: () => void };

/** Renders the non-ready states; calls `children` with the value when ready. */
export function WidgetBody<T>({
  state,
  onRetry,
  empty,
  children,
}: StateProps & { state: Loadable<T>; empty: string; children: (value: T) => ReactNode }) {
  switch (state.status) {
    case 'loading':
      return (
        <p className={styles.stateText} role="status">
          Loading…
        </p>
      );
    case 'error':
      return (
        <div className={styles.stateError} role="alert">
          <Badge variant="danger">Error</Badge>
          <p className={styles.stateText}>Couldn't load rates: {state.message}</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </div>
      );
    case 'empty':
      return <p className={styles.stateText}>{empty}</p>;
    case 'ready':
      return <>{children(state.value)}</>;
  }
}

/** A cell spanning `span` of the 12 columns. Its card stretches so a row has equal heights. */
export function Cell({ span, id, children }: { span: 3 | 4 | 8 | 12; id?: string; children: ReactNode }) {
  return (
    <div id={id} className={[styles.cell, styles[`span${span}`]].join(' ')}>
      {children}
    </div>
  );
}

function Widget({ title, actions, children }: { title?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <Card title={title} actions={actions} elevation="raised" density="compact" fullWidth>
      {children}
    </Card>
  );
}

// --- 1. KPI row: 4 equal cards ---------------------------------------------

export function KpiTiles({ state, onRetry }: StateProps & { state: Loadable<Kpi[]> }) {
  return (
    <>
      {KPI_CURRENCIES.map((code) => {
        const tile: Loadable<Kpi> =
          state.status === 'ready'
            ? (() => {
                const kpi = state.value.find((k) => k.code === code);
                return kpi ? { status: 'ready', value: kpi } : { status: 'empty' };
              })()
            : state;
        return (
          <Cell key={code} span={3}>
            {/* No card title: Stat's label names the pair. Non-ready states keep the pair as title. */}
            <Widget title={tile.status === 'ready' ? undefined : pair(code)}>
              <WidgetBody state={tile} onRetry={onRetry} empty="No rate today.">
                {(kpi) => (
                  <Stat
                    size="lg"
                    label={kpi.pair}
                    value={formatRate(kpi.rate)}
                    change={kpiChange(kpi)}
                    chart={
                      kpi.trend.length > 1 ? (
                        <span className={styles.kpiSpark}>
                          <Sparkline values={kpi.trend} tone="primary" label={`${kpi.pair} 30-day trend`} />
                        </span>
                      ) : undefined
                    }
                  />
                )}
              </WidgetBody>
            </Widget>
          </Cell>
        );
      })}
    </>
  );
}

// --- 2. Main chart ----------------------------------------------------------

export function RateChart({ state, onRetry }: StateProps & { state: Loadable<ChartData> }) {
  return (
    <Widget title="EUR/USD">
      <WidgetBody state={state} onRetry={onRetry} empty="No history for this pair.">
        {(chart) => (
          <Tabs
            variant="segmented"
            aria-label="Chart range"
            defaultValue="90"
            items={RANGES.map((days) => ({
              value: String(days),
              label: days === 365 ? '1Y' : `${days}D`,
              content:
                chart.byRange[days].length > 1 ? (
                  <LineChart
                    points={chart.byRange[days]}
                    label={`${chart.pair}, last ${days} days`}
                    formatValue={formatRate}
                    formatDate={formatDate}
                  />
                ) : (
                  <p className={styles.stateText}>Not enough data for {days} days.</p>
                ),
            }))}
          />
        )}
      </WidgetBody>
    </Widget>
  );
}

// --- 3. Table with a 30D sparkline column -----------------------------------

const columns: TableColumn<RateRow>[] = [
  {
    key: 'code',
    header: 'Currency',
    render: (r) => (
      <span className={styles.currency}>
        <strong>{r.code}</strong> <span className={styles.secondary}>{r.name}</span>
      </span>
    ),
    sortValue: (r) => r.code,
  },
  { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate), sortValue: (r) => r.rate },
  { key: 'd1', header: '1D %', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
  { key: 'd30', header: '30D %', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
  {
    key: 'trend',
    header: '30D',
    render: (r) =>
      r.trend.length > 1 ? (
        <span className={styles.tableSpark}>
          <Sparkline values={r.trend} tone={trendTone(r.change30dPct)} label={`${pair(r.code)} 30-day trend`} />
        </span>
      ) : null,
  },
  { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
  { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
];

export function RatesTable({ state, onRetry, emptyText }: StateProps & { state: Loadable<RateRow[]>; emptyText?: string }) {
  return (
    <Widget title="All currencies">
      <WidgetBody state={state} onRetry={onRetry} empty={emptyText ?? 'No rates to show.'}>
        {(rows) => <Table caption="Euro exchange rates, 1 EUR =" columns={columns} rows={rows} getRowKey={(r) => r.code} />}
      </WidgetBody>
    </Widget>
  );
}

// --- 4. Biggest movers (30D) -------------------------------------------------

function MoverList({ title, items }: { title: string; items: Mover[] }) {
  return (
    <section className={styles.moverGroup} aria-label={title}>
      <h4 className={styles.moverHeading}>{title}</h4>
      {items.length === 0 ? (
        <p className={styles.stateText}>None over 30 days.</p>
      ) : (
        <ul className={styles.moverList}>
          {items.map((m) => (
            <li key={m.code} className={styles.moverItem}>
              <strong>{m.pair}</strong>
              <span>{formatRate(m.rate)}</span>
              <Delta value={m.change30dPct} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function BiggestMovers({ state, onRetry }: StateProps & { state: Loadable<Movers> }) {
  const resolved: Loadable<Movers> =
    state.status === 'ready' && state.value.up.length + state.value.down.length === 0 ? { status: 'empty' } : state;
  return (
    <Widget title="Biggest movers (30D)">
      <WidgetBody state={resolved} onRetry={onRetry} empty="No currency moved more than 0.01% in 30 days.">
        {(movers) => (
          <div className={styles.movers}>
            <MoverList title="Up" items={movers.up} />
            <MoverList title="Down" items={movers.down} />
          </div>
        )}
      </WidgetBody>
    </Widget>
  );
}

// --- 5. Converter -----------------------------------------------------------

export function Converter({ state, onRetry }: StateProps & { state: Loadable<ConverterData> }) {
  return (
    <Widget title="Converter">
      <WidgetBody state={state} onRetry={onRetry} empty="No rates to convert with.">
        {(data) => <ConverterForm data={data} />}
      </WidgetBody>
    </Widget>
  );
}

function ConverterForm({ data }: { data: ConverterData }) {
  // Form input is local UI state; the calculation is convert() from data.ts.
  const [amount, setAmount] = useState('1000');
  const [from, setFrom] = useState('EUR');
  const [to, setTo] = useState('USD');

  const value = Number(amount);
  const invalid = amount.trim() === '' || !Number.isFinite(value) || value < 0;
  const result = invalid ? null : convert(data.rates, value, from, to);
  const unitRate = convert(data.rates, 1, from, to);

  return (
    <div className={styles.converter}>
      <TextField
        label="Amount"
        type="number"
        inputMode="decimal"
        min={0}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={invalid ? 'Enter an amount of 0 or more.' : undefined}
      />
      <div className={styles.converterPair}>
        <Select label="From" options={data.options} value={from} onChange={(e) => setFrom(e.target.value)} />
        {/* md, not sm: same height as the selects so the row lines up. */}
        <Button
          variant="secondary"
          aria-label="Swap currencies"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        >
          ⇄
        </Button>
        <Select label="To" options={data.options} value={to} onChange={(e) => setTo(e.target.value)} />
      </div>
      <div className={styles.converterResult} aria-live="polite">
        <p className={styles.converterValue}>{result === null ? '–' : `${formatAmount(result)} ${to}`}</p>
        {unitRate !== null && (
          <p className={styles.secondary}>
            1 {from} = {formatRate(unitRate)} {to} · as of {formatDate(data.asOf)}
          </p>
        )}
      </div>
    </div>
  );
}
