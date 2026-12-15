import { WidgetGrid } from 'ds-playground';
import type { Loadable } from '../shared/fxData';
import { AsOf, ProductShell } from '../shared/ProductShell';
import { AlertsPanel } from './AlertsPanel';
import { AS_OF, buildWatchlist, useWatchlistData, type WatchlistData } from './data';
import { AiSummary, BiggestMove, News, SymbolDistribution, WatchTable } from './widgets';

// Evenrate multi-asset watchlist (stocks, indices, futures, forex, crypto). Job: "Which of the symbols I follow moved
// the most today, and is anything near a price level I care about?" One overview row of four, as in the Figma glow
// frame (134:2420): symbol distribution, AI summary (mock), the biggest move today (the largest number) and news;
// under them the watchlist grouped by asset class. The Alerts panel lists alerts nearest first. Frame: the shared
// ProductShell (AppShell flat + TopNav + SideNav) + WidgetGrid + SidePanel. Prices and news are static samples
// (data.ts): no market feed is wired up. Looks its best in the Glow theme (?theme=glow).

export function Watchlist() {
  const { state, retry } = useWatchlistData();
  return <WatchlistView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function WatchlistView({ state, onRetry }: { state: Loadable<WatchlistData>; onRetry: () => void }) {
  const w = buildWatchlist(state);

  return (
    <ProductShell
      page="watchlist"
      title="My watchlist"
      titleSize="xl"
      headerActions={state.status === 'ready' ? <AsOf>{AS_OF}</AsOf> : undefined}
      panel={<AlertsPanel state={w.alerts} onRetry={onRetry} />}
    >
      {/* One grid, so the gap above the table is the grid gap (Figma). Overview in one row of four equal widgets
          (3 columns each: 2 were too narrow for the biggest move's number under ~1880px, Wen 15 Dec); on a medium
          grid (1440 with the panel open) two rows of two (6 + 6). */}
      <WidgetGrid fill>
        <WidgetGrid.Item span={3} spanMedium={6}>
          <SymbolDistribution state={w.distribution} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3} spanMedium={6}>
          <AiSummary state={w.summary} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3} spanMedium={6}>
          <BiggestMove state={w.biggest} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3} spanMedium={6}>
          <News state={w.news} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={12}>
          <WatchTable state={w.rows} onRetry={onRetry} />
        </WidgetGrid.Item>
      </WidgetGrid>
    </ProductShell>
  );
}
