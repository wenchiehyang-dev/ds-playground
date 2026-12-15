import { useState } from 'react';
import { Bell, ChartLine, LayoutDashboard, LayoutTemplate, Plus, Search, Settings, Table2, UserRound } from 'lucide-react';
import { AppShell, Avatar, Button, SideNav, TextField, TopNav, WidgetGrid, type SideNavSection } from 'ds-playground';
import { ViewerControls } from '../../ViewerControls';
import type { Loadable } from '../FxDashboard/data';
import { Logo, LogoMark } from '../FxDashboardV3/FxDashboardV3';
import { AlertsPanel } from './AlertsPanel';
import { AS_OF, buildWatchlist, NEXT_OPEN, useWatchlistData, type WatchlistData } from './data';
import { AiSummary, BiggestMove, News, SymbolDistribution, WatchTable } from './widgets';
import styles from './Watchlist.module.css';

// Evenrate multi-asset watchlist (stocks, indices, futures, forex, crypto). Job: "Which of the symbols I follow moved
// the most today, and is anything near a price level I care about?" One overview row of four, as in the Figma glow
// frame (134:2420): symbol distribution, AI summary (mock), the biggest move today (the largest number) and news;
// under them the watchlist grouped by asset class. The Alerts panel lists alerts nearest first. Frame: the same as
// FxDashboardV3 (AppShell flat + TopNav + SideNav + WidgetGrid + SidePanel). Prices and news are static samples
// (data.ts): no market feed is wired up. Looks its best in the Glow theme (?theme=glow).

const NAV = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'rates', label: 'Rates', icon: Table2 },
  { value: 'alerts', label: 'Alerts', icon: Bell, badge: '99+', badgeTone: 'notification' as const },
  { value: 'settings', label: 'Settings', icon: Settings },
];

const SECTIONS: SideNavSection[] = [
  {
    label: 'Favorites',
    items: [
      { value: 'fav-asml', label: 'ASML Holding', icon: ChartLine },
      { value: 'fav-sap', label: 'SAP', icon: ChartLine },
      { value: 'fav-sx5e', label: 'Euro Stoxx 50', icon: ChartLine },
    ],
  },
  {
    label: 'Dashboards',
    action: <Button variant="ghost" size="sm" icon={Plus} iconOnly aria-label="New dashboard" />,
    visibleCount: 7,
    items: [
      { value: 'euro-fx', label: 'Euro FX rates', icon: LayoutTemplate },
      { value: 'euro-bonds', label: 'Euro area bonds', icon: LayoutTemplate },
      { value: 'central-banks', label: 'Central banks', icon: LayoutTemplate },
      { value: 'equity', label: 'Equity indices', icon: LayoutTemplate },
      { value: 'watchlist', label: 'My watchlist', icon: UserRound },
      { value: 'chf-hedging', label: 'CHF hedging', icon: UserRound },
      { value: 'em-carry', label: 'EM carry trades', icon: UserRound },
      { value: 'commodities', label: 'Commodities', icon: LayoutTemplate },
      { value: 'nordic', label: 'Nordic currencies', icon: UserRound },
      { value: 'q1-hedge', label: 'Q1 hedge review', icon: UserRound },
    ],
  },
];

const LINKS = [
  { value: 'markets', label: 'Markets' },
  { value: 'forex', label: 'Forex' },
  { value: 'screener', label: 'Screener' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'news', label: 'News' },
];

// Mock account photo: Unsplash, free license (Vitaly Gariev). Falls back to the initials if it can't load.
const AVATAR = 'https://images.unsplash.com/photo-1758518727888-ffa196002e59?auto=format&fit=facearea&facepad=3&w=96&h=96&q=80';

export function Watchlist() {
  const { state, retry } = useWatchlistData();
  return <WatchlistView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function WatchlistView({ state, onRetry }: { state: Loadable<WatchlistData>; onRetry: () => void }) {
  const [page, setPage] = useState('watchlist');
  const [link, setLink] = useState('markets');
  const w = buildWatchlist(state);

  return (
    <AppShell
      data-density="compact"
      frame="flat"
      nav={
        <SideNav
          aria-label="Evenrate"
          collapsible
          resizable
          header={<Logo />}
          mark={<LogoMark />}
          items={NAV}
          sections={SECTIONS}
          value={page}
          onChange={setPage}
          footer={
            <>
              <ViewerControls />
              <ExchangeStatus />
            </>
          }
        />
      }
      topBar={
        <TopNav
          aria-label="Markets"
          links={LINKS}
          value={link}
          onChange={setLink}
          search={<TextField label="Search markets" hideLabel variant="search" icon={Search} placeholder="Search" shortcut="⌘K" />}
          actions={
            <>
              <Button variant="ghost" size="sm" icon={Bell} iconOnly indicator aria-label="Alerts, unread" />
              <Avatar initials="WY" name="Your account" src={AVATAR} />
            </>
          }
        />
      }
      header={
        <AppShell.Header
          title="My watchlist"
          size="xl"
          actions={state.status === 'ready' ? <span className={styles.asOf}>{AS_OF}</span> : undefined}
        />
      }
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
    </AppShell>
  );
}

/** Nav footer: exchange status (a mock: closed after the 14 Dec close) and the next open. */
function ExchangeStatus() {
  return (
    <div className={styles.status}>
      <span className={styles.statusClosed}>
        <span className={styles.statusDot} aria-hidden="true" />
        Euronext · Xetra closed
      </span>
      <span className={styles.statusTerm}>
        Next open
        <span className={styles.statusValue}>{NEXT_OPEN}</span>
      </span>
      <span className={styles.statusTerm}>Sample prices, not live</span>
    </div>
  );
}
