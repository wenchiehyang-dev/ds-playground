import { BellRing, Plus } from 'lucide-react';
import { Button, SidePanel, Skeleton } from 'ds-playground';
import type { Loadable } from '../FxDashboard/data';
import { formatDistance, formatLevel, NEAR_PCT, type AlertRow } from './data';
import { NoAlerts, NotReady, StatusBadge } from './widgets';
import styles from './Watchlist.module.css';

// Alerts panel: every price alert, nearest to its level first (triggered ones on top). One SidePanel for every
// state, so collapsing it or changing its width survives the data loading.

export function AlertsPanel({ state, onRetry }: { state: Loadable<AlertRow[]>; onRetry: () => void }) {
  return (
    <SidePanel title="Alerts" icon={BellRing} footer={<Button variant="secondary" size="sm" icon={Plus}>New alert</Button>}>
      {state.status === 'ready' && !state.data.length ? (
        <NoAlerts />
      ) : state.status === 'ready' ? (
        <div className={styles.panelBody}>
          <ul className={styles.alertList} aria-label="Price alerts, nearest to their level first">
            {state.data.map((r) => (
              <li key={r.symbol} className={styles.alertRow}>
                <div className={styles.alertTop}>
                  <span className={styles.alertName}>
                    {r.name}
                    {r.symbol !== r.name && <span className={styles.subtle}> {r.symbol}</span>}
                  </span>
                  <StatusBadge alert={r.alert} />
                </div>
                <div className={styles.alertValues}>
                  <span>{formatLevel(r.alert, r.decimals)}</span>
                  <span>{r.alert.status === 'triggered' ? 'Reached' : `${formatDistance(r.alert)} to go`}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className={styles.note}>Near means within {NEAR_PCT.toFixed(2)}% of the level. Levels are checked against each closing price.</p>
        </div>
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={8} label="Loading alerts" />} emptyTitle="Nothing watched yet" />
      )}
    </SidePanel>
  );
}
