import { useState } from 'react';
import { Bell, ChartLine, LayoutDashboard, LayoutTemplate, Plus, Search, Settings, Table2, UserRound } from 'lucide-react';
import { AppShell, Avatar, Button, SideNav, TextField, TopNav, WidgetGrid, type SideNavSection } from 'ds-playground';
import { ViewerControls } from '../../ViewerControls';
import { useFxData, type FxData, type Loadable } from '../FxDashboard/data';
import { Logo, LogoMark, MarketStatus } from '../FxDashboardV3/FxDashboardV3';
import { buildV3 } from '../FxDashboardV3/data';
import { AlertsPanel } from './AlertsPanel';
import { buildWatchlist } from './data';
import { AlertCount, BiggestMove, ClosestAlert, WatchTable } from './widgets';
import styles from './Watchlist.module.css';

// Evenrate watchlist. Job: "Which of the instruments I follow moved the most today, and is anything near a level
// I care about?" Top-left: the biggest move today (the largest number). Then the alert nearest its level and the
// alert counts; under them every watched pair, biggest move first. The Alerts panel lists alerts nearest first.
// Frame: the same as FxDashboardV3 (AppShell flat + TopNav + SideNav + WidgetGrid + SidePanel), same ECB data.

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
      { value: 'fav-eurusd', label: 'EUR/USD', icon: ChartLine },
      { value: 'fav-eurchf', label: 'EUR/CHF', icon: ChartLine },
      { value: 'fav-bund', label: 'Bund 10Y', icon: ChartLine },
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
  const { state, retry } = useFxData();
  return <WatchlistView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function WatchlistView({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const [page, setPage] = useState('watchlist');
  const [link, setLink] = useState('forex');
  const v3 = buildV3(state);
  const w = buildWatchlist(state);

  return (
    <AppShell
      data-density="compact"
      frame="flat"
      nav={
        <SideNav
          aria-label="Evenrate"
          collapsible
          header={<Logo />}
          mark={<LogoMark />}
          items={NAV}
          sections={SECTIONS}
          value={page}
          onChange={setPage}
          footer={
            <>
              <ViewerControls />
              <MarketStatus nextFixing={v3.nextFixing.status === 'ready' ? v3.nextFixing.data : '–'} />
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
          size="md"
          actions={v3.asOf.status === 'ready' ? <span className={styles.asOf}>{v3.asOf.data}</span> : undefined}
        />
      }
      panel={<AlertsPanel state={w.alerts} onRetry={onRetry} />}
    >
      {/* Headline tiles in their own grid, so only the table grid (fill) takes the extra height. */}
      <WidgetGrid>
        <WidgetGrid.Item span={3}>
          <BiggestMove state={w.rows} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3}>
          <ClosestAlert state={w.alerts} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3}>
          <AlertCount status="triggered" state={w.alerts} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3}>
          <AlertCount status="near" state={w.alerts} onRetry={onRetry} />
        </WidgetGrid.Item>
      </WidgetGrid>
      <WidgetGrid fill>
        <WidgetGrid.Item span={12}>
          <WatchTable state={w.rows} onRetry={onRetry} />
        </WidgetGrid.Item>
      </WidgetGrid>
    </AppShell>
  );
}
