import { useState, type ReactNode } from 'react';
import { Badge, Button, Card, Delta, Select, Table, Tabs, TextField, type TableColumn } from 'ds-playground';
import { LineChart, Sparkline } from './charts';
import {
  KPI_CURRENCIES,
  RANGES,
  convert,
  formatAmount,
  formatDate,
  formatRate,
  pair,
  type ChartData,
  type ConverterData,
  type Kpi,
  type Loadable,
  type RateRow,
  type SparklineData,
} from './data';
import styles from './MarketDashboard.module.css';

// Widgets only render props. Each one gets a Loadable<T> and shows
// loading / error / empty / ready accordingly.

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

/** A grid cell spanning `span` of the 12 columns. Children stretch to the row height. */
export function Cell({ span, children }: { span: 2 | 3 | 6 | 9; children: ReactNode }) {
  return <div className={[styles.cell, styles[`span${span}`]].join(' ')}>{children}</div>;
}

// --- 1. KPI tiles: hero (EUR/USD) + three -----------------------------------

export function KpiTiles({ state, onRetry, previous }: StateProps & { state: Loadable<Kpi[]>; previous?: string }) {
  return (
    <>
      {KPI_CURRENCIES.map((code, index) => {
        const hero = index === 0;
        const tile: Loadable<Kpi> =
          state.status === 'ready'
            ? (() => {
                const kpi = state.value.find((k) => k.code === code);
                return kpi ? { status: 'ready', value: kpi } : { status: 'empty' };
              })()
            : state;
        return (
          <Cell key={code} span={hero ? 3 : 2}>
            <Card title={pair(code)} density="compact" fullWidth>
              <WidgetBody state={tile} onRetry={onRetry} empty="No rate today.">
                {(kpi) => (
                  <div className={styles.kpi}>
                    <p className={hero ? styles.heroValue : styles.kpiValue}>{formatRate(kpi.rate)}</p>
                    <p className={styles.kpiChange}>
                      <Delta value={kpi.change} format="number" />
                      <Delta value={kpi.changePct} />
                    </p>
                    {previous && <p className={styles.secondary}>vs. {formatDate(previous)}</p>}
                  </div>
                )}
              </WidgetBody>
            </Card>
          </Cell>
        );
      })}
    </>
  );
}

// --- 2. Line chart ----------------------------------------------------------

export function RateChart({ state, onRetry }: StateProps & { state: Loadable<ChartData> }) {
  return (
    <Card title="EUR/USD history" density="compact" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No history for this pair.">
        {(chart) => (
          <Tabs
            size="sm"
            aria-label="Chart range"
            defaultValue="90"
            items={RANGES.map((days) => ({
              value: String(days),
              label: `${days} days`,
              content:
                chart.byRange[days].length > 1 ? (
                  <LineChart
                    points={chart.byRange[days]}
                    seriesLabel={chart.pair}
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
    </Card>
  );
}

// --- 3. Table ---------------------------------------------------------------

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
  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
  { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
  { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
  { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
];

export function RatesTable({ state, onRetry }: StateProps & { state: Loadable<RateRow[]> }) {
  return (
    <Card title="All currencies · 1 EUR =" density="compact" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No rates to show.">
        {(rows) => <Table caption="Euro exchange rates" columns={columns} rows={rows} getRowKey={(r) => r.code} />}
      </WidgetBody>
    </Card>
  );
}

// --- 4. Sparklines ----------------------------------------------------------

export function Sparklines({ state, onRetry }: StateProps & { state: Loadable<SparklineData[]> }) {
  return (
    <Card title="30-day trend" density="compact" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No trend data.">
        {(items) => (
          <ul className={styles.sparkList}>
            {items.map((item) => (
              <li key={item.code} className={styles.sparkItem}>
                <span className={styles.sparkCode}>{item.code}</span>
                {item.values.length > 1 ? (
                  <Sparkline values={item.values} label={`${item.pair} 30-day trend`} />
                ) : (
                  <span className={styles.secondary}>No data</span>
                )}
                <Delta value={item.change30dPct} />
              </li>
            ))}
          </ul>
        )}
      </WidgetBody>
    </Card>
  );
}

// --- 5. Converter -----------------------------------------------------------

export function Converter({ state, onRetry }: StateProps & { state: Loadable<ConverterData> }) {
  return (
    <Card title="Converter" density="compact" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No rates to convert with.">
        {(data) => <ConverterForm data={data} />}
      </WidgetBody>
    </Card>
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
        <Button
          variant="secondary"
          size="sm"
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
        <p className={styles.kpiValue}>{result === null ? '–' : `${formatAmount(result)} ${to}`}</p>
        {unitRate !== null && (
          <p className={styles.secondary}>
            1 {from} = {formatRate(unitRate)} {to}
          </p>
        )}
      </div>
    </div>
  );
}
