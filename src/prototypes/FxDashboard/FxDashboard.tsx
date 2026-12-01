import { Heading } from 'ds-playground';
import { buildWidgets, useFxData, type FxData, type Loadable } from './data';
import { ChatPanel } from './ChatPanel';
import { Converter, CrossRates, Fixings, KpiTile, Movers, RateChart, RatesTable, YearRange } from './widgets';
import styles from './FxDashboard.module.css';

// Job: "Where is the euro today, and how did it get here?" EUR/USD, the headline number, sits top-left.
// Data flow: useFxData() (fetch) → buildWidgets() (calculations) → one Loadable prop per widget.
// Terminal density: the screen opts into the compact token scale with data-density="compact".

export function FxDashboard() {
  const { state, retry } = useFxData();
  return <FxDashboardView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardView({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const w = buildWidgets(state);
  const meta = ['ECB reference rates', 'Base EUR', ...(w.asOf.status === 'ready' ? [w.asOf.data] : [])].join(' · ');
  const cell = (span: string) => [styles.cell, span].join(' ');

  return (
    <div className={styles.page} data-density="compact">
      <main className={styles.main}>
        <header className={styles.header}>
          <Heading level={1} size="sm">Euro FX rates</Heading>
          <span className={styles.subtle}>{meta}</span>
        </header>

        {w.kpis.map((kpi, i) => (
          <div key={w.kpiPairs[i]} className={cell(styles.span2)}>
            <KpiTile pair={w.kpiPairs[i]} state={kpi} onRetry={onRetry} />
          </div>
        ))}

        {/* Left: every ECB rate. Right: a 2-column stack of smaller widgets, same gap.
            On narrower screens the stack wraps below the table instead of squeezing it. */}
        <div className={styles.body}>
        <div className={[styles.cell, styles.ratesCell].join(' ')}>
          <RatesTable state={w.rates} onRetry={onRetry} />
        </div>
        <div className={styles.stack}>
          <div className={cell(styles.full)}>
            <RateChart state={w.chart} onRetry={onRetry} />
          </div>
          <div className={cell(styles.full)}>
            <CrossRates state={w.cross} onRetry={onRetry} />
          </div>
          <div className={styles.cell}>
            <Movers state={w.movers} onRetry={onRetry} />
          </div>
          <div className={styles.cell}>
            <YearRange state={w.range} onRetry={onRetry} />
          </div>
          <div className={styles.cell}>
            <Converter state={w.converter} onRetry={onRetry} />
          </div>
          <div className={styles.cell}>
            <Fixings state={w.fixings} onRetry={onRetry} />
          </div>
        </div>
        </div>
      </main>
      <aside className={styles.aside} aria-label="Assistant">
        <ChatPanel state={w.chat} onRetry={onRetry} />
      </aside>
    </div>
  );
}
