import type { ReactNode } from 'react';
import {
  Button,
  Card,
  Delta,
  Flag,
  LineChart,
  Skeleton,
  Sparkline,
  StackedBar,
  StateMessage,
  Table,
  Tabs,
} from 'ds-playground';
import { formatPctPlain, formatRate, type ChartData, type Loadable, type MoverRow, type MoversData, type RangeRow, type RateRow } from '../FxDashboard/data';
import type { FixingRowV3, Spread, SpreadsData } from './data';
import styles from './FxDashboardV3.module.css';

// v3 widgets: outlined cards (Card, default density: padding and title gap --space-24, Display S title) in a flat
// frame. Each gets its own Loadable and renders loading, error, empty or data.

/** Loading, error and empty states, shared by every widget. */
function NotReady<T>({ state, onRetry, loading, emptyTitle }: { state: Loadable<T>; onRetry: () => void; loading: ReactNode; emptyTitle: string }) {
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
  if (state.status === 'empty') return <StateMessage tone="empty" title={emptyTitle} description="The ECB publishes on business days only." />;
  return null;
}

function Widget<T>({
  title,
  actions,
  state,
  onRetry,
  loading,
  emptyTitle,
  children,
}: {
  title: string;
  actions?: ReactNode;
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  children: (data: T) => ReactNode;
}) {
  return (
    <Card title={title} actions={state.status === 'ready' ? actions : undefined} fullWidth>
      {state.status === 'ready' ? children(state.data) : <NotReady state={state} onRetry={onRetry} loading={loading} emptyTitle={emptyTitle} />}
    </Card>
  );
}

const Ccy = ({ code, name }: { code: string; name?: string }) => <abbr title={name} className={styles.currency}>{code}</abbr>;

// --- Chart of the picked pair, with range switch ------------------------------------------------

export function RateChart({ state, pair, onRetry }: { state: Loadable<ChartData>; pair: string; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? state.data.pair : pair}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton variant="block" height={260} label="Loading chart" />}
      emptyTitle={`No ${pair} history`}
    >
      {(data) => (
        <Tabs
          // Remount per pair, so a new pair opens on the default range.
          key={data.pair}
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
                <LineChart points={range.points} label={data.pair} height={220} valueAxis="right" />
              </div>
            ),
          }))}
        />
      )}
    </Widget>
  );
}

// --- Euro area 10Y spreads over the Bund -------------------------------------------------------

export function Spreads({ state, onRetry }: { state: Loadable<SpreadsData>; onRetry: () => void }) {
  return (
    <Widget
      title="Euro area 10Y spreads"
      actions={<Button variant="ghost" size="sm">View all</Button>}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={8} label="Loading spreads" />}
      emptyTitle="No bond yields yet"
    >
      {(data) => {
        const max = Math.max(...data.rows.map((r) => r.yieldPct));
        return (
          <div className={styles.spreads}>
            <ul className={styles.spreadList} aria-label="10-year yields and spread over the German Bund">
              {data.rows.map((row) => (
                <SpreadRow key={row.country} row={row} bund={data.bundPct} max={max} />
              ))}
            </ul>
            <p className={styles.legend}>
              <span className={styles.legendItem}><span className={[styles.legendDot, styles.legendMuted].join(' ')} />Bund 10Y yield · {data.bundPct.toFixed(2)}%</span>
              <span className={styles.legendItem}><span className={[styles.legendDot, styles.legendPrimary].join(' ')} />Spread vs Bund</span>
            </p>
          </div>
        );
      }}
    </Widget>
  );
}

function SpreadRow({ row, bund, max }: { row: Spread; bund: number; max: number }) {
  const spreadPct = row.yieldPct - bund;
  return (
    <li className={styles.spreadRow}>
      <div className={styles.spreadTop}>
        <Flag country={row.country} />
        <div className={styles.spreadName}>
          <span className={styles.spreadCountry}>{row.name}</span>
          <span className={styles.spreadBond}>{row.bond}</span>
        </div>
        <div className={styles.spreadValues}>
          <span className={styles.spreadYield}>{row.yieldPct.toFixed(2)}%</span>
          <span className={styles.spreadBps}>+{row.spreadBps} bps</span>
        </div>
      </div>
      <StackedBar
        max={max}
        label={`${row.name} 10Y: Bund ${bund.toFixed(2)}% plus spread ${spreadPct.toFixed(2)}%`}
        segments={[
          { value: bund, tone: 'muted' },
          { value: spreadPct, tone: 'primary' },
        ]}
      />
    </li>
  );
}

// --- All ECB rates, with changes, 30-day range, volatility and trend ------------------------------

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
          caption="ECB reference rates: 1-day, 30-day and 1-year changes, 30-day range, volatility and trend per currency against the euro"
          rows={rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <Ccy code={r.code} name={r.name} />, sortValue: (r) => r.code },
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
            { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
            { key: 'y1', header: '1Y', align: 'end', render: (r) => <Delta value={r.change1yPct} />, sortValue: (r) => r.change1yPct },
            { key: 'low', header: '30D low', align: 'end', render: (r) => formatRate(r.low30), sortValue: (r) => r.low30 },
            { key: 'high', header: '30D high', align: 'end', render: (r) => formatRate(r.high30), sortValue: (r) => r.high30 },
            { key: 'vol', header: 'Vol 30D', align: 'end', render: (r) => formatPctPlain(r.vol30), sortValue: (r) => r.vol30 },
            {
              key: 'trend',
              header: '30D trend',
              align: 'end',
              // Colored by the 30-day change (the 30D column), with a dotted line where the 30 days started.
              render: (r) => (
                <span className={styles.trend}>
                  <Sparkline points={r.points30} label={`EUR/${r.code}, last 30 days`} height={14} tone="change" baseline />
                </span>
              ),
            },
          ]}
        />
      )}
    </Widget>
  );
}

// --- Top movers today ----------------------------------------------------------------------------

export function Movers({ state, onRetry }: { state: Loadable<MoversData>; onRetry: () => void }) {
  return (
    <Widget title="Top movers" state={state} onRetry={onRetry} loading={<Skeleton lines={6} label="Loading movers" />} emptyTitle="No moves yet">
      {(data) => (
        <Table<MoverRow>
          caption="Biggest 1-day moves against the euro: risers first, then fallers"
          rows={[...data.up, ...data.down]}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <abbr title={r.pair} className={styles.currency}>{r.code}</abbr>, sortValue: (r) => r.code },
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
          ]}
        />
      )}
    </Widget>
  );
}

// --- 52-week range -------------------------------------------------------------------------------

/** 4 decimals, except currencies quoted in the hundreds (JPY): 2, so the column fits. */
const rangeValue = (code: string, n: number) => (code === 'JPY' ? n.toFixed(2) : formatRate(n));

export function YearRange({ state, onRetry }: { state: Loadable<RangeRow[]>; onRetry: () => void }) {
  return (
    <Widget title="52-week range" state={state} onRetry={onRetry} loading={<Skeleton lines={6} label="Loading ranges" />} emptyTitle="No 1-year history">
      {(rows) => (
        <Table<RangeRow>
          caption="1-year low and high per currency against the euro"
          rows={rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'code', header: 'Ccy', render: (r) => <Ccy code={r.code} />, sortValue: (r) => r.code },
            { key: 'low', header: 'Low', align: 'end', render: (r) => rangeValue(r.code, r.low1y), sortValue: (r) => r.low1y },
            { key: 'high', header: 'High', align: 'end', render: (r) => rangeValue(r.code, r.high1y), sortValue: (r) => r.high1y },
          ]}
        />
      )}
    </Widget>
  );
}

// --- Latest EUR/USD fixings ----------------------------------------------------------------------

export function Fixings({ state, onRetry }: { state: Loadable<{ pair: string; rows: FixingRowV3[] }>; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? `${state.data.pair} fixings` : 'EUR/USD fixings'}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={10} label="Loading fixings" />}
      emptyTitle="No fixings yet"
    >
      {(data) => (
        <Table<FixingRowV3>
          caption={`Latest ${data.pair} ECB fixings, newest first: the rate (US dollars per euro), its inverse (euros per US dollar) and the change from the fixing before`}
          rows={data.rows}
          getRowKey={(r) => r.date}
          columns={[
            { key: 'date', header: 'Date', render: (r) => r.label },
            { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate) },
            { key: 'inverse', header: 'USD/EUR', align: 'end', render: (r) => formatRate(r.inverse) },
            { key: 'chg', header: 'Chg', align: 'end', render: (r) => <Delta value={r.change} format="number" /> },
            { key: 'chgPct', header: 'Chg %', align: 'end', render: (r) => <Delta value={r.changePct} /> },
          ]}
        />
      )}
    </Widget>
  );
}
