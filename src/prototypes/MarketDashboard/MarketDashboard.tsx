import type { MouseEvent } from 'react';
import { Heading } from 'ds-playground';
import { answerQuestion, formatDate, useMarketData, widget, type MarketState } from './data';
import { ChatPanel } from './ChatPanel';
import { BiggestMovers, Cell, Converter, KpiTiles, RateChart, RatesTable } from './widgets';
import styles from './MarketDashboard.module.css';

// The job: "How is the euro moving today?" KPI row first, then history, detail and tools.

/** Live screen: the only place that fetches. Everything below gets props. */
export function MarketDashboard() {
  const { state, retry } = useMarketData();
  return <MarketDashboardView state={state} onRetry={retry} />;
}

type ViewProps = { state: MarketState; onRetry: () => void };

// Nav targets: only Overview exists, so Rates and Converter scroll to their widget.
const NAV = [
  { id: 'overview', label: 'Overview' },
  { id: 'rates', label: 'Rates' },
  { id: 'converter', label: 'Converter' },
];

function scrollTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
  event.preventDefault(); // keep the viewer's hash route
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Pure view: pass any state (loading, error, empty, ready) to render it. */
export function MarketDashboardView({ state, onRetry }: ViewProps) {
  const model = state.status === 'ready' ? state.value : null;

  return (
    <div className={styles.app}>
      <header className={styles.appHeader}>
        <span className={styles.product}>Euro Desk</span>
        <nav aria-label="Main">
          <ul className={styles.nav}>
            {NAV.map((item, i) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={[styles.navItem, i === 0 ? styles.navItemActive : ''].join(' ')}
                  aria-current={i === 0 ? 'page' : undefined}
                  onClick={(e) => scrollTo(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className={styles.status}>
          ECB reference rates · updated once per working day ~16:00 CET
          {model && ` · last update ${formatDate(model.asOf)}`}
        </p>
      </header>

      <div className={styles.body}>
        <main className={styles.main} id="overview">
          <header className={styles.pageHeader}>
            <Heading>Overview</Heading>
            <p className={styles.subtitle}>
              Rates per 1 EUR{model && ` · changes vs. ${formatDate(model.previous)}`}
            </p>
          </header>

          <div className={styles.grid}>
            <KpiTiles state={widget(state, (m) => m.kpis)} onRetry={onRetry} />

            <Cell span={8}>
              <RateChart state={widget(state, (m) => m.chart)} onRetry={onRetry} />
            </Cell>
            <Cell span={4} id="converter">
              <Converter state={widget(state, (m) => m.converter)} onRetry={onRetry} />
            </Cell>

            <Cell span={8} id="rates">
              <RatesTable state={widget(state, (m) => m.rows)} onRetry={onRetry} />
            </Cell>
            <Cell span={4}>
              <BiggestMovers state={widget(state, (m) => m.movers)} onRetry={onRetry} />
            </Cell>
          </div>
        </main>

        <aside className={styles.aside} aria-label="Market assistant">
          <ChatPanel
            state={widget(state, (m) => ({ messages: m.chat, suggestions: m.suggestions }))}
            answer={(question) => (model ? answerQuestion(model, question) : '')}
            onRetry={onRetry}
          />
        </aside>
      </div>
    </div>
  );
}
