import { BellRing, Plus } from 'lucide-react';
import { Button, SidePanel, Skeleton } from 'ds-playground';
import type { Loadable } from '../FxDashboard/data';
import { formatDistance, formatLevel, NEAR_PCT, type Alert, type WatchRow } from './data';
import { NoAlerts, NotReady, StatusBadge } from './widgets';
import styles from './Watchlist.module.css';

// Alerts panel: every alert, nearest to its level first (triggered ones on top). One SidePanel for every state,
// so collapsing it or changing its width survives the data loading.

export function AlertsPanel({ state, onRetry }: { state: Loadable<(WatchRow & { alert: Alert })[]>; onRetry: () => void }) {
  return (
    <SidePanel
      title="Alerts"
      icon={BellRing}
      footer={<Button variant="secondary" size="sm" icon={Plus}>New alert</Button>}
    >
      {state.status === 'ready' && !state.data.length ? (
        <NoAlerts />
      ) : state.status === 'ready' ? (
        <div className={styles.panelBody}>
          <ul className={styles.alertList} aria-label="Alerts, nearest to their level first">
            {state.data.map((r) => (
              <li key={r.code} className={styles.alertRow}>
                <div className={styles.alertTop}>
                  <span className={styles.alertPair}>{r.pair}</span>
                  <StatusBadge alert={r.alert} />
                </div>
                <div className={styles.alertValues}>
                  <span>{formatLevel(r.alert)}</span>
                  <span>{r.alert.status === 'triggered' ? 'Reached' : `${formatDistance(r.alert)} to go`}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className={styles.note}>
            Near means within {NEAR_PCT.toFixed(2)}% of the level. Levels are checked against each ECB fixing, 16:00 CET.
          </p>
        </div>
      ) : (
        <NotReady
          state={state}
          onRetry={onRetry}
          loading={<Skeleton lines={8} label="Loading alerts" />}
          emptyTitle="No rates yet"
        />
      )}
    </SidePanel>
  );
}
