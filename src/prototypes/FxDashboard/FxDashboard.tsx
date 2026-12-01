import { Heading } from 'ds-playground';
import { buildWidgets, useFxData, type FxData, type Loadable } from './data';
import { ChatPanel } from './ChatPanel';
import { Converter, KpiTile, RateChart, RatesTable, SparklineList } from './widgets';
import styles from './FxDashboard.module.css';

// Job: "Where is the euro today, and how did it get here?" EUR/USD, the headline number, sits top-left.
// Data flow: useFxData() (fetch) → buildWidgets() (calculations) → one Loadable prop per widget.

export function FxDashboard() {
  const { state, retry } = useFxData();
  return <FxDashboardView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardView({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const w = buildWidgets(state);
  const asOf =
    w.asOf.status === 'ready' ? `ECB reference rates, base EUR · as of ${w.asOf.data}` : 'ECB reference rates, base EUR';

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <Heading level={1} size="md">Euro FX rates</Heading>
          <span className={styles.subtle}>{asOf}</span>
        </header>
        {w.kpis.map((kpi, i) => (
          <div key={w.kpiPairs[i]} className={[styles.cell, styles.span3].join(' ')}>
            <KpiTile pair={w.kpiPairs[i]} state={kpi} onRetry={onRetry} />
          </div>
        ))}
        <div className={[styles.cell, styles.span8].join(' ')}>
          <RateChart state={w.chart} onRetry={onRetry} />
        </div>
        <div className={[styles.cell, styles.span4].join(' ')}>
          <Converter state={w.converter} onRetry={onRetry} />
        </div>
        <div className={[styles.cell, styles.span8].join(' ')}>
          <RatesTable state={w.table} onRetry={onRetry} />
        </div>
        <div className={[styles.cell, styles.span4].join(' ')}>
          <SparklineList state={w.sparklines} onRetry={onRetry} />
        </div>
      </main>
      <aside className={styles.aside} aria-label="Assistant">
        <ChatPanel state={w.chat} onRetry={onRetry} />
      </aside>
    </div>
  );
}
