import { createContext, useContext, useId, useState, type ReactNode } from 'react';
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
import type {
  ChartData,
  Code,
  ConverterData,
  CrossData,
  FixingRow,
  FixingsData,
  Kpi,
  Loadable,
  MoverRow,
  MoversData,
  RangeRow,
  RateRow,
} from './data';
import { formatPctPlain, formatRate } from './data';
import styles from './FxDashboard.module.css';

// Presentational widgets: each gets its own Loadable as a prop and renders loading, error, empty or data.
// Sizes follow the compact density tokens the screen opts into (data-density="compact").

const CHART_HEIGHT = 90;

/**
 * Card look of every widget below: raised cards (this dashboard) or flat sections (a screen in
 * `AppShell frame="flat"`, e.g. the v3 rebuild). Set once around the widgets with the provider.
 */
export const WidgetElevation = createContext<'raised' | 'flat'>('raised');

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

/** A compact widget card with its loading, error and empty states. */
function Widget<T>({
  title,
  state,
  onRetry,
  loading,
  emptyTitle,
  children,
}: {
  title: string;
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  children: (data: T) => ReactNode;
}) {
  const elevation = useContext(WidgetElevation);
  return (
    <Card title={title} elevation={elevation} density="compact" fullWidth>
      {state.status === 'ready' ? children(state.data) : <NotReady state={state} onRetry={onRetry} loading={loading} emptyTitle={emptyTitle} />}
    </Card>
  );
}

const Ccy = ({ code, name }: { code: string; name?: string }) => (
  <abbr title={name} className={styles.currency}>{code}</abbr>
);

// --- KPI tile ----------------------------------------------------------------------------------

export function KpiTile({ pair, state, onRetry }: { pair: string; state: Loadable<Kpi>; onRetry: () => void }) {
  return (
    <Card elevation="raised" density="compact" fullWidth>
      {state.status === 'ready' ? (
        <Stat size="md" label={state.data.pair} value={state.data.rate} change={state.data.change} />
      ) : (
        <div className={styles.kpi}>
          <span className={styles.kpiLabel}>{pair}</span>
          <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={2} />} emptyTitle={`No ${pair} rate`} />
        </div>
      )}
    </Card>
  );
}

// --- EUR/USD line chart with range switch ------------------------------------------------------

export function RateChart({
  state,
  onRetry,
  height = CHART_HEIGHT,
  valueAxis,
  pair = 'EUR/USD',
}: {
  state: Loadable<ChartData>;
  /** The pair shown while loading or empty (once ready, the data names it). */
  pair?: string;
  onRetry: () => void;
  /** Chart height in px (default 90, this dashboard's compact chart). */
  height?: number;
  valueAxis?: 'left' | 'right';
}) {
  return (
    <Widget
      title={state.status === 'ready' ? state.data.pair : pair}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton variant="block" height={height} label="Loading chart" />}
      emptyTitle={`No ${pair} history`}
    >
      {(data) => (
        <Tabs
          aria-label="Chart range"
          size="sm"
          variant="segmented"
          defaultValue="90"
          items={data.ranges.map((range) => ({
            value: range.key,
            label: range.label,
            content: (
              <div className={styles.chartBody}>
                <dl className={styles.rangeStats}>
                  <div><dt>Low</dt><dd>{range.low}</dd></div>
                  <div><dt>High</dt><dd>{range.high}</dd></div>
                  <div><dt>Chg</dt><dd><Delta value={range.changePct} /></dd></div>
                </dl>
                <LineChart points={range.points} label={data.pair} height={height} valueAxis={valueAxis} />
              </div>
            ),
          }))}
        />
      )}
    </Widget>
  );
}

// --- All ECB rates, with 1Y change, volatility and a 30-day trend per row ----------------------

export function RatesTable({ state, onRetry }: { state: Loadable<RateRow[]>; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? `Euro rates · ${state.data.length} currencies` : 'Euro rates'}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={24} label="Loading rates" />}
      emptyTitle="No rates yet"
    >
      {(rows) => (
        <Table<RateRow>
          caption="ECB reference rates: 1 EUR in each currency, with 1-day, 30-day and 1-year changes, 30-day range, volatility and trend"
          rows={rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <Ccy code={r.code} name={r.name} />, sortValue: (r) => r.code },
            // No rate column: the rates table beside it has every rate, and a 2-column widget has no room for it.
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
            { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
            { key: 'y1', header: '1Y', align: 'end', render: (r) => <Delta value={r.change1yPct} />, sortValue: (r) => r.change1yPct },
            { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
            { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
            { key: 'vol', header: 'Vol 30D', align: 'end', render: (r) => formatPctPlain(r.vol30), sortValue: (r) => r.vol30 },
            {
              key: 'trend',
              header: '30D trend',
              render: (r) => (
                <span className={styles.trend}>
                  <Sparkline points={r.points30} label={`EUR/${r.code}, last 30 days`} height={14} tone="muted" />
                </span>
              ),
            },
          ]}
        />
      )}
    </Widget>
  );
}

// --- Cross rates: every major against every other, through EUR ---------------------------------

export function CrossRates({ state, onRetry }: { state: Loadable<CrossData>; onRetry: () => void }) {
  return (
    <Widget title="Cross rates" state={state} onRetry={onRetry} loading={<Skeleton lines={6} label="Loading cross rates" />} emptyTitle="No cross rates yet">
      {(data) => (
        <Table<CrossData['rows'][number]>
          caption="Cross rates: 1 unit of the row currency in each column currency"
          rows={data.rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'from', header: '1 ×', render: (r) => <Ccy code={r.code} /> },
            ...data.codes.map((to, j) => ({
              key: to,
              header: to,
              align: 'end' as const,
              render: (r: CrossData['rows'][number]) => r.values[j] ?? <span className={styles.diagonal}>—</span>,
            })),
          ]}
        />
      )}
    </Widget>
  );
}

// --- Top movers today --------------------------------------------------------------------------

export function Movers({ state, onRetry }: { state: Loadable<MoversData>; onRetry: () => void }) {
  return (
    <Widget title="Top movers · 1D" state={state} onRetry={onRetry} loading={<Skeleton lines={6} label="Loading movers" />} emptyTitle="No moves yet">
      {(data) => (
        <Table<MoverRow>
          caption="Biggest 1-day moves against the euro: risers first, then fallers"
          rows={[...data.up, ...data.down]}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <abbr title={r.pair} className={styles.currency}>{r.code}</abbr>, sortValue: (r) => r.code },
            // No rate column: the rates table beside it has every rate, and a 2-column widget has no room for it.
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
          ]}
        />
      )}
    </Widget>
  );
}

// --- 52-week range -----------------------------------------------------------------------------

export function YearRange({ state, onRetry }: { state: Loadable<RangeRow[]>; onRetry: () => void }) {
  return (
    <Widget title="52-week range" state={state} onRetry={onRetry} loading={<Skeleton lines={6} label="Loading ranges" />} emptyTitle="No 1-year history">
      {(rows) => (
        <Table<RangeRow>
          caption="1-year low and high per currency, and where today's rate sits in that range (0% = at the low, 100% = at the high)"
          rows={rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <Ccy code={r.code} />, sortValue: (r) => r.code },
            { key: 'low', header: 'Low', align: 'end', render: (r) => formatRate(r.low1y), sortValue: (r) => r.low1y },
            { key: 'high', header: 'High', align: 'end', render: (r) => formatRate(r.high1y), sortValue: (r) => r.high1y },
            { key: 'pos', header: 'Pos', align: 'end', render: (r) => formatPctPlain(r.position), sortValue: (r) => r.position },
          ]}
        />
      )}
    </Widget>
  );
}

// --- Latest EUR/USD fixings --------------------------------------------------------------------

export function Fixings({ state, onRetry }: { state: Loadable<FixingsData>; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? `${state.data.pair} fixings` : 'EUR/USD fixings'}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={6} label="Loading fixings" />}
      emptyTitle="No fixings yet"
    >
      {(data) => (
        <Table<FixingRow>
          caption={`Latest ${data.pair} ECB fixings, newest first, with the change from the fixing before`}
          rows={data.rows}
          getRowKey={(r) => r.date}
          columns={[
            { key: 'date', header: 'Date', render: (r) => r.label },
            { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate) },
            { key: 'chg', header: 'Chg', align: 'end', render: (r) => <Delta value={r.change} format="number" /> },
          ]}
        />
      )}
    </Widget>
  );
}

// --- Converter ---------------------------------------------------------------------------------

export function Converter({ state, onRetry }: { state: Loadable<ConverterData>; onRetry: () => void }) {
  return (
    <Widget title="Converter" state={state} onRetry={onRetry} loading={<Skeleton lines={3} label="Loading converter" />} emptyTitle="Nothing to convert yet">
      {(data) => <ConverterForm data={data} />}
    </Widget>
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
      <p id={resultId} aria-live="polite" className={styles.result}>
        {conversion && (
          <>
            <span className={styles.resultValue}>
              {conversion.amount} {from} =<br />
              <strong>{conversion.result} {to}</strong>
            </span>
            <span className={styles.subtle}>{conversion.rateLine}</span>
          </>
        )}
      </p>
    </div>
  );
}
