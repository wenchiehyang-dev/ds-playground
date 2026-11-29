import { useState, type ReactNode } from 'react';
import { Badge, Button, Card, Delta, Select, Table, Tabs, TextField, type TableColumn } from 'ds-playground';
import { LineChart, Sparkline } from './charts';
import {
  RANGES,
  convert,
  formatAmount,
  formatDate,
  formatRate,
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
      return <p className={styles.stateText} role="status">Loading rates…</p>;
    case 'error':
      return (
        <div className={styles.stateError} role="alert">
          <Badge variant="danger">Error</Badge>
          <p className={styles.stateText}>Couldn't load rates: {state.message}</p>
          <Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>
        </div>
      );
    case 'empty':
      return <p className={styles.stateText}>{empty}</p>;
    case 'ready':
      return <>{children(state.value)}</>;
  }
}

// --- 1. KPI tiles -----------------------------------------------------------

export function KpiTiles({ state, onRetry, previous }: StateProps & { state: Loadable<Kpi[]>; previous?: string }) {
  if (state.status !== 'ready') {
    return (
      <Card title="Key rates" fullWidth>
        <WidgetBody state={state} onRetry={onRetry} empty="No key rates available.">{() => null}</WidgetBody>
      </Card>
    );
  }
  return (
    <div className={styles.kpis}>
      {state.value.map((kpi) => (
        <Card key={kpi.code} title={kpi.pair} fullWidth>
          <p className={styles.kpiRate}>{formatRate(kpi.rate)}</p>
          <p className={styles.kpiChange}>
            <Delta value={kpi.change} format="number" />
            <Delta value={kpi.changePct} />
          </p>
          {previous && <p className={styles.subtle}>vs. {formatDate(previous)}</p>}
        </Card>
      ))}
    </div>
  );
}

// --- 2. Line chart ----------------------------------------------------------

export function RateChart({ state, onRetry }: StateProps & { state: Loadable<ChartData> }) {
  const title = state.status === 'ready' ? `${state.value.pair} history` : 'EUR/USD history';
  return (
    <Card title={title} fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No history for this pair.">
        {(chart) => (
          <Tabs
            aria-label="Chart range"
            defaultValue="90"
            items={RANGES.map((days) => ({
              value: String(days),
              label: `${days} days`,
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
        <strong>{r.code}</strong> <span className={styles.subtle}>{r.name}</span>
      </span>
    ),
    sortValue: (r) => r.code,
  },
  { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate), sortValue: (r) => r.rate },
  { key: 'd1', header: '1D %', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
  { key: 'd30', header: '30D %', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
  { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
  { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
];

export function RatesTable({ state, onRetry }: StateProps & { state: Loadable<RateRow[]> }) {
  return (
    <Card title="All rates (1 EUR =)" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No rates to show.">
        {(rows) => <Table caption="Euro exchange rates" columns={columns} rows={rows} getRowKey={(r) => r.code} />}
      </WidgetBody>
    </Card>
  );
}

// --- 4. Sparklines ----------------------------------------------------------

export function Sparklines({ state, onRetry }: StateProps & { state: Loadable<SparklineData[]> }) {
  return (
    <Card title="30-day trend" fullWidth>
      <WidgetBody state={state} onRetry={onRetry} empty="No trend data.">
        {(items) => (
          <ul className={styles.sparkList}>
            {items.map((item) => (
              <li key={item.code} className={styles.sparkItem}>
                <span className={styles.sparkCode}>{item.code}</span>
                {item.values.length > 1 ? (
                  <Sparkline
                    values={item.values}
                    trend={item.change30dPct}
                    label={`${item.pair} 30-day trend`}
                  />
                ) : (
                  <span className={styles.subtle}>No data</span>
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
    <Card title="Converter" fullWidth>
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
        <p className={styles.kpiRate}>{result === null ? '–' : `${formatAmount(result)} ${to}`}</p>
        {unitRate !== null && (
          <p className={styles.subtle}>1 {from} = {formatRate(unitRate)} {to}</p>
        )}
      </div>
    </div>
  );
}
