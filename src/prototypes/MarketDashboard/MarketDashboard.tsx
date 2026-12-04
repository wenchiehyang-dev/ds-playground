import { useState } from 'react';
import { ArrowLeftRight, Bell, LayoutDashboard, Search, Settings, Table2 } from 'lucide-react';
import { AppShell, Card, SideNav, TextField, WidgetGrid } from 'ds-playground';
import { answerQuestion, formatDate, useMarketData, widget, type MarketState } from './data';
import { ChatPanel } from './ChatPanel';
import { BiggestMovers, Converter, KpiTiles, RateChart, RatesTable } from './widgets';
import styles from './MarketDashboard.module.css';

// The job: "How is the euro moving today?" KPI row first, then history, detail and tools.
// Layout: AppShell (nav, header, scrolling main, chat panel) + WidgetGrid. No page CSS.

/** Live screen: the only place that fetches. Everything below gets props. */
export function MarketDashboard() {
  const { state, retry } = useMarketData();
  return <MarketDashboardView state={state} onRetry={retry} />;
}

type ViewProps = { state: MarketState; onRetry: () => void };

const NAV = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'rates', label: 'Rates', icon: Table2 },
  { value: 'converter', label: 'Converter', icon: ArrowLeftRight },
  { value: 'alerts', label: 'Alerts', icon: Bell },
  { value: 'settings', label: 'Settings', icon: Settings },
];

// Overview, Rates and Converter are sections of this one screen; the others aren't built.
const SECTION: Record<string, string | undefined> = { overview: 'overview', rates: 'rates', converter: 'converter' };

/** Pure view: pass any state (loading, error, empty, ready) to render it. */
export function MarketDashboardView({ state, onRetry }: ViewProps) {
  const model = state.status === 'ready' ? state.value : null;
  const [page, setPage] = useState('overview');
  const [query, setQuery] = useState('');
  const isBuilt = SECTION[page] !== undefined;
  const title = NAV.find((n) => n.value === page)?.label ?? 'Overview';

  function navigate(value: string) {
    setPage(value);
    const id = SECTION[value];
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  // Search filters the currency table by code or name.
  const q = query.trim().toLowerCase();
  const matches = (code: string, name: string) => !q || code.toLowerCase().includes(q) || name.toLowerCase().includes(q);

  const status = [
    'ECB reference rates per 1 EUR, updated once per working day ~16:00 CET',
    ...(model ? [`last update ${formatDate(model.asOf)}, changes vs. ${formatDate(model.previous)}`] : []),
  ].join(' · ');

  return (
    <AppShell
      data-density="compact"
      nav={
        <SideNav
          collapsible
          items={NAV}
          value={page}
          onChange={navigate}
          header={
            <div className={styles.product}>
              Euro Desk
              <span>FX monitor</span>
            </div>
          }
          footer="Data: ECB via Frankfurter"
        />
      }
      header={
        <AppShell.Header
          title={title}
          meta={status}
          actions={
            <div className={styles.search}>
              <TextField
                label="Search currencies"
                hideLabel
                icon={Search}
                type="search"
                placeholder="Search currencies"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          }
        />
      }
      panel={
        <ChatPanel
          state={widget(state, (m) => ({ messages: m.chat, suggestions: m.suggestions }))}
          answer={(question) => (model ? answerQuestion(model, question) : '')}
          onRetry={onRetry}
        />
      }
    >
      {isBuilt ? (
        <>
          <WidgetGrid id="overview">
            <KpiTiles state={widget(state, (m) => m.kpis)} onRetry={onRetry} />
            <WidgetGrid.Item span={8}>
              <RateChart state={widget(state, (m) => m.chart)} onRetry={onRetry} />
            </WidgetGrid.Item>
            <WidgetGrid.Item span={4} id="converter">
              <Converter state={widget(state, (m) => m.converter)} onRetry={onRetry} />
            </WidgetGrid.Item>
          </WidgetGrid>
          {/* Its own grid, so only this last row grows to the bottom; the rows above keep their height. */}
          <WidgetGrid fill>
            <WidgetGrid.Item span={8} id="rates">
              <RatesTable
                state={widget(state, (m) => m.rows.filter((r) => matches(r.code, r.name)))}
                emptyText={q ? `No currency matches “${query.trim()}”.` : undefined}
                onRetry={onRetry}
              />
            </WidgetGrid.Item>
            <WidgetGrid.Item span={4}>
              <BiggestMovers state={widget(state, (m) => m.movers)} onRetry={onRetry} />
            </WidgetGrid.Item>
          </WidgetGrid>
        </>
      ) : (
        <WidgetGrid fill>
          <WidgetGrid.Item span={12}>
            <Card title={title} elevation="raised" density="compact" fullWidth>
              {title} isn't part of this prototype. Overview, Rates and Converter are.
            </Card>
          </WidgetGrid.Item>
        </WidgetGrid>
      )}
    </AppShell>
  );
}
