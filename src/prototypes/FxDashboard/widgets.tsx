import { useId, useState, type ReactNode } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  Button,
  Card,
  Delta,
  LineChart,
  Select,
  Skeleton,
  Sparkline,
  Stat,
  StateMessage,
  Table,
  Tabs,
  TextField,
} from 'ds-playground';
import type { ChartData, Code, ConverterData, Kpi, Loadable, SparkRow, TableRow } from './data';
import { formatRate } from './data';
import styles from './FxDashboard.module.css';

// Presentational widgets: each gets its own Loadable as a prop and renders loading, error, empty or data.

const CHART_HEIGHT = 220;

/** Loading, error and empty states, shared by every widget. Returns null when the data is ready. */
function NotReady<T>({
  state,
  onRetry,
  loading,
  emptyTitle,
}: {
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
}) {
  if (state.status === 'loading') return <>{loading}</>;
  if (state.status === 'error') {
    return (
      <StateMessage
        tone="error"
        title="Couldn't load rates"
        description={state.message}
        action={<Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>}
      />
    );
  }
  if (state.status === 'empty') {
    return <StateMessage tone="empty" title={emptyTitle} description="The ECB publishes on business days only." />;
  }
  return null;
}

// --- 1. KPI tile -------------------------------------------------------------------------------

export function KpiTile({ pair, state, onRetry }: { pair: string; state: Loadable<Kpi>; onRetry: () => void }) {
  return (
    <Card elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <div className={styles.kpi}>
          <Stat size="lg" label={state.data.pair} value={state.data.rate} change={state.data.change} />
          <span className={styles.subtle}>vs {state.data.previousDate} fixing</span>
        </div>
      ) : (
        <div className={styles.kpi}>
          <span className={styles.subtle}>{pair}</span>
          <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={2} />} emptyTitle={`No ${pair} rate`} />
        </div>
      )}
    </Card>
  );
}

// --- 2. Line chart with range switch -----------------------------------------------------------

export function RateChart({ state, onRetry }: { state: Loadable<ChartData>; onRetry: () => void }) {
  const title = state.status === 'ready' ? state.data.pair : 'EUR/USD';
  return (
    <Card title={title} elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <Tabs
          aria-label="Chart range"
          size="sm"
          variant="segmented"
          defaultValue="90"
          items={state.data.ranges.map((range) => ({
            value: range.key,
            label: range.label,
            content: (
              <div className={styles.chartBody}>
                <dl className={styles.rangeStats}>
                  <div><dt>Low</dt><dd>{range.low}</dd></div>
                  <div><dt>High</dt><dd>{range.high}</dd></div>
                  <div><dt>Change</dt><dd><Delta value={range.changePct} /></dd></div>
                </dl>
                <LineChart points={range.points} label={state.data.pair} height={CHART_HEIGHT} />
              </div>
            ),
          }))}
        />
      ) : (
        <NotReady
          state={state}
          onRetry={onRetry}
          loading={<Skeleton variant="block" height={CHART_HEIGHT} label="Loading chart" />}
          emptyTitle="No EUR/USD history"
        />
      )}
    </Card>
  );
}

// --- 3. Rates table ----------------------------------------------------------------------------

export function RatesTable({ state, onRetry }: { state: Loadable<TableRow[]>; onRetry: () => void }) {
  return (
    <Card title="Euro rates" elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <Table<TableRow>
          caption="Euro reference rates: 1 EUR in each currency, with 1-day and 30-day changes"
          rows={state.data}
          getRowKey={(r) => r.code}
          columns={[
            {
              key: 'code',
              header: 'Currency',
              render: (r) => <abbr title={r.name} className={styles.currency}>{r.code}</abbr>,
              sortValue: (r) => r.code,
            },
            { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate), sortValue: (r) => r.rate },
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
            { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
            { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
            { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
          ]}
        />
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={8} label="Loading rates" />} emptyTitle="No rates yet" />
      )}
    </Card>
  );
}

// --- 4. Sparklines -----------------------------------------------------------------------------

export function SparklineList({ state, onRetry }: { state: Loadable<SparkRow[]>; onRetry: () => void }) {
  return (
    <Card title="30-day trend" elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <ul className={styles.sparkList}>
          {state.data.map((row) => (
            <li key={row.code} className={styles.sparkRow}>
              <span>{row.code}</span>
              <Sparkline points={row.points} label={`${row.pair}, last 30 days`} height={24} />
              <span className={styles.num}>{row.rate}</span>
              <Delta value={row.change30dPct} />
            </li>
          ))}
        </ul>
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={8} label="Loading trends" />} emptyTitle="No trends yet" />
      )}
    </Card>
  );
}

// --- 5. Converter ------------------------------------------------------------------------------

export function Converter({ state, onRetry }: { state: Loadable<ConverterData>; onRetry: () => void }) {
  return (
    <Card title="Converter" elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <ConverterForm data={state.data} />
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={4} label="Loading converter" />} emptyTitle="Nothing to convert yet" />
      )}
    </Card>
  );
}

function ConverterForm({ data }: { data: ConverterData }) {
  const [amount, setAmount] = useState('1000');
  const [from, setFrom] = useState<Code>('EUR');
  const [to, setTo] = useState<Code>(data.codes.includes('USD') ? 'USD' : data.codes[1]);
  const resultId = useId();
  const options = data.codes.map((c) => ({ value: c, label: c }));
  const value = Number(amount);
  const valid = amount.trim() !== '' && Number.isFinite(value) && value >= 0;
  const conversion = valid ? data.convert(value, from, to) : null;

  return (
    <div className={styles.converter}>
      <TextField
        label="Amount"
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={valid ? undefined : 'Enter an amount of 0 or more'}
        aria-describedby={resultId}
      />
      <div className={styles.pairRow}>
        <Select label="From" options={options} value={from} onChange={(e) => setFrom(e.target.value as Code)} />
        <Button
          variant="secondary"
          icon={ArrowLeftRight}
          iconOnly
          aria-label="Swap currencies"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        />
        <Select label="To" options={options} value={to} onChange={(e) => setTo(e.target.value as Code)} />
      </div>
      <div id={resultId} aria-live="polite" className={styles.result}>
        {conversion && (
          <>
            <Stat size="md" label={`${conversion.amount} ${from} =`} value={conversion.result} unit={to} />
            <span className={styles.subtle}>{conversion.rateLine} · ECB reference rate</span>
          </>
        )}
      </div>
    </div>
  );
}
