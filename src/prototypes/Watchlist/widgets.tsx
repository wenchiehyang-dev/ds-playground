import type { ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { Badge, Button, Card, Delta, Skeleton, Sparkline, Stat, StateMessage, Table } from 'ds-playground';
import { CURRENCY_NAMES, formatPct, formatPctPlain, formatRate, type Loadable } from '../FxDashboard/data';
import { formatDistance, formatLevel, NEAR_PCT, type Alert, type WatchRow } from './data';
import styles from './Watchlist.module.css';

// Watchlist widgets: outlined cards (Card, default density) in a flat frame, like FxDashboardV3.
// Each gets its own Loadable and renders loading, error, empty or data.

export function NotReady<T>({ state, onRetry, loading, emptyTitle, emptyDescription }: {
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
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
    return <StateMessage tone="empty" title={emptyTitle} description={emptyDescription ?? 'The ECB publishes on business days only.'} />;
  }
  return null;
}

function Widget<T>({ title, actions, state, onRetry, loading, emptyTitle, children }: {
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

/** "0.0123 (+0.84%)": the Stat change line, unsigned absolute change and signed percent. */
const changeLine = (r: WatchRow) => ({
  value: `${Math.abs(r.change1d).toFixed(4)} (${formatPct(r.change1dPct)})`,
  direction: r.change1dPct > 0 ? ('up' as const) : r.change1dPct < 0 ? ('down' as const) : ('flat' as const),
});

export const NoAlerts = () => <StateMessage tone="empty" title="No alerts set" description="Set a level on a watched pair to hear when it gets close." />;

export const StatusBadge = ({ alert }: { alert?: Alert }) =>
  alert?.status === 'triggered' ? <Badge variant="neutral">Triggered</Badge> : alert?.status === 'near' ? <Badge variant="neutral">Near</Badge> : null;

// --- Headline: the biggest move today -----------------------------------------------------------

export function BiggestMove({ state, onRetry }: { state: Loadable<WatchRow[]>; onRetry: () => void }) {
  return (
    <Widget title="Biggest move today" state={state} onRetry={onRetry} loading={<Skeleton lines={2} label="Loading moves" />} emptyTitle="No moves yet">
      {(rows) => <Stat label={rows[0].pair} value={formatRate(rows[0].rate)} change={changeLine(rows[0])} size="lg" />}
    </Widget>
  );
}

// --- The open alert nearest to its level ----------------------------------------------------------

type AlertRows = Loadable<(WatchRow & { alert: Alert })[]>;

export function ClosestAlert({ state, onRetry }: { state: AlertRows; onRetry: () => void }) {
  return (
    <Widget title="Closest to an alert" state={state} onRetry={onRetry} loading={<Skeleton lines={2} label="Loading alerts" />} emptyTitle="No rates yet">
      {(rows) => {
        if (!rows.length) return <NoAlerts />;
        const open = rows.find((r) => r.alert.status !== 'triggered');
        if (!open) return <StateMessage tone="empty" title="No open alerts" description="Every alert has reached its level." />;
        return <Stat label={`${open.pair} · distance to ${formatRate(open.alert.level)}`} value={formatPctPlain(open.alert.distancePct)} />;
      }}
    </Widget>
  );
}

// --- Alert counts: triggered, and near their level ------------------------------------------------

export function AlertCount({ status, state, onRetry }: { status: 'triggered' | 'near'; state: AlertRows; onRetry: () => void }) {
  return (
    <Widget
      title={status === 'triggered' ? 'Triggered alerts' : 'Near an alert'}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={2} label="Loading alerts" />}
      emptyTitle="No rates yet"
    >
      {(rows) => !rows.length ? <NoAlerts /> : (
        <Stat
          label={status === 'triggered' ? `of ${rows.length} alerts` : `within ${NEAR_PCT.toFixed(2)}% of the level`}
          value={String(rows.filter((r) => r.alert.status === status).length)}
        />
      )}
    </Widget>
  );
}

// --- Every watched pair --------------------------------------------------------------------------

export function WatchTable({ state, onRetry }: { state: Loadable<WatchRow[]>; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? `Watched pairs · ${state.data.length}` : 'Watched pairs'}
      actions={<Button size="sm" icon={Plus}>Add pair</Button>}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={10} label="Loading watchlist" />}
      emptyTitle="No rates yet"
    >
      {(rows) => (
        <Table<WatchRow>
          caption="Watched pairs, biggest 1-day move first: rate, 1-day and 30-day change, 30-day trend, alert level, distance to it and alert status"
          rows={rows}
          getRowKey={(r) => r.code}
          columns={[
            { key: 'pair', header: 'Pair', render: (r) => <abbr title={`Euro / ${CURRENCY_NAMES[r.code]}`} className={styles.pair}>{r.pair}</abbr>, sortValue: (r) => r.pair },
            { key: 'rate', header: 'Rate', align: 'end', render: (r) => formatRate(r.rate), sortValue: (r) => r.rate },
            { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1d} format="number" percentChange={r.change1dPct} />, sortValue: (r) => Math.abs(r.change1dPct) },
            { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
            {
              key: 'trend',
              header: '30D trend',
              align: 'end',
              // Colored by the 30-day change (the 30D column), with a dotted line where the 30 days started.
              render: (r) => (
                <span className={styles.trend}>
                  <Sparkline points={r.points30} label={`${r.pair}, last 30 days`} height={14} tone="change" baseline />
                </span>
              ),
            },
            { key: 'alert', header: 'Alert', align: 'end', render: (r) => (r.alert ? formatLevel(r.alert) : <span className={styles.none}>None</span>) },
            {
              key: 'to',
              header: 'To alert',
              align: 'end',
              render: (r) => (r.alert ? formatDistance(r.alert) : <span className={styles.none}>–</span>),
              sortValue: (r) => r.alert?.distancePct ?? Number.POSITIVE_INFINITY,
            },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge alert={r.alert} /> },
          ]}
        />
      )}
    </Widget>
  );
}
