import { answerQuestion, formatLongDate, useMarketData, widget, type MarketState } from './data';
import { ChatPanel } from './ChatPanel';
import { Converter, KpiTiles, RateChart, RatesTable, Sparklines } from './widgets';
import styles from './MarketDashboard.module.css';

/** Live screen: the only place that fetches. Everything below gets props. */
export function MarketDashboard() {
  const { state, retry } = useMarketData();
  return <MarketDashboardView state={state} onRetry={retry} />;
}

type ViewProps = { state: MarketState; onRetry: () => void };

/** Pure view: pass any state (loading, error, empty, ready) to render it. */
export function MarketDashboardView({ state, onRetry }: ViewProps) {
  const model = state.status === 'ready' ? state.value : null;

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.heading}>Market data</h1>
          <p className={styles.subtle}>
            ECB euro reference rates via Frankfurter
            {model && ` · as of ${formatLongDate(model.asOf)}, 1-day changes vs. ${formatLongDate(model.previous)}`}
          </p>
        </header>

        <KpiTiles state={widget(state, (m) => m.kpis)} previous={model?.previous} onRetry={onRetry} />

        <div className={styles.row}>
          <RateChart state={widget(state, (m) => m.chart)} onRetry={onRetry} />
          <Converter state={widget(state, (m) => m.converter)} onRetry={onRetry} />
        </div>

        <div className={styles.row}>
          <RatesTable state={widget(state, (m) => m.rows)} onRetry={onRetry} />
          <Sparklines state={widget(state, (m) => m.sparklines)} onRetry={onRetry} />
        </div>
      </main>

      <aside className={styles.aside} aria-label="Market assistant">
        <ChatPanel
          state={widget(state, (m) => m.chat)}
          answer={(question) => (model ? answerQuestion(model, question) : '')}
          onRetry={onRetry}
        />
      </aside>
    </div>
  );
}
