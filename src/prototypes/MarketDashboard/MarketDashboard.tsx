import { Heading } from 'ds-playground';
import { answerQuestion, formatLongDate, useMarketData, widget, type MarketState } from './data';
import { ChatPanel } from './ChatPanel';
import { Cell, Converter, KpiTiles, RateChart, RatesTable, Sparklines } from './widgets';
import styles from './MarketDashboard.module.css';

// The job: "How is the euro moving today?" The hero number (EUR/USD today) sits top-left.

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
          <Heading>Euro today</Heading>
          <p className={styles.secondary}>
            ECB reference rates via Frankfurter
            {model && ` · ${formatLongDate(model.asOf)}, changes vs. ${formatLongDate(model.previous)}`}
          </p>
        </header>

        <KpiTiles state={widget(state, (m) => m.kpis)} previous={model?.previous} onRetry={onRetry} />

        <Cell span={6}>
          <RateChart state={widget(state, (m) => m.chart)} onRetry={onRetry} />
        </Cell>
        <Cell span={3}>
          <Converter state={widget(state, (m) => m.converter)} onRetry={onRetry} />
        </Cell>

        <Cell span={6}>
          <RatesTable state={widget(state, (m) => m.rows)} onRetry={onRetry} />
        </Cell>
        <Cell span={3}>
          <Sparklines state={widget(state, (m) => m.sparklines)} onRetry={onRetry} />
        </Cell>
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
