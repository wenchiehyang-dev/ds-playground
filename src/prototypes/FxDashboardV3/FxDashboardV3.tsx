import { useState } from 'react';
import { Bell, ChartLine, LayoutDashboard, LayoutTemplate, Plus, Search, Settings, Table2, UserRound } from 'lucide-react';
import { AppShell, Avatar, Button, SideNav, Skeleton, Stat, TextField, TopNav, WidgetGrid, type SideNavSection } from 'ds-playground';
import { ViewerControls } from '../../ViewerControls';
import { chartFor, useFxData, type FxData, type Loadable, type Quote } from '../FxDashboard/data';
import { AssistantPanel } from './AssistantPanel';
import { buildV3 } from './data';
import { Fixings, Movers, RateChart, RatesTable, Spreads, YearRange } from './widgets';
import styles from './FxDashboardV3.module.css';

// Rebuild of Wen's hand-adjusted Figma "v3 · FX dashboard" (node 55:2823, 14 Dec 2026), product "Evenrate".
// Job: "Where is the euro today, and how did it get here?" The pair picker (top-left) picks what the chart shows.
// Frame: AppShell frame="flat" (one page surface; nav, top bar and assistant panel divided by strong lines),
// widgets as outlined cards in WidgetGrids. Rates: live ECB data via the FX dashboard's data layer.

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
    // Predefined dashboards first, then the user's own.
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

export function FxDashboardV3() {
  const { state, retry } = useFxData();
  return <FxDashboardV3View state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardV3View({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const [quote, setQuote] = useState<Quote>('USD');
  const [page, setPage] = useState('euro-fx');
  const [link, setLink] = useState('forex');
  const w = buildV3(state);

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
              <MarketStatus nextFixing={w.nextFixing.status === 'ready' ? w.nextFixing.data : '–'} />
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
          title="Euro FX rates"
          size="md"
          actions={w.asOf.status === 'ready' ? <span className={styles.asOf}>{w.asOf.data}</span> : undefined}
        />
      }
      panel={<AssistantPanel state={w.chat} onRetry={onRetry} onShowPair={setQuote} />}
    >
      {/* Pair picker: which pair the chart shows. The picked one is raised. */}
      <WidgetGrid role="group" aria-label="Pair shown in the chart">
        {w.kpis.map(({ pair, state: k }) => (
          <WidgetGrid.Item key={pair} span={2}>
            {k.status === 'ready' ? (
              <Stat
                label={k.data.pair}
                value={k.data.rate}
                change={k.data.change}
                layout="inline"
                selected={k.data.code === quote}
                onSelect={() => setQuote(k.data.code)}
              />
            ) : (
              <div className={styles.pairPlaceholder}>
                <span className={styles.pairLabel}>{pair}</span>
                {k.status === 'loading' ? <Skeleton lines={1} label={`Loading ${pair}`} /> : <span className={styles.pairLabel}>–</span>}
              </div>
            )}
          </WidgetGrid.Item>
        ))}
      </WidgetGrid>

      {/* One grid for every widget, like Figma v3: the gap between rows equals the gap between columns. */}
      <WidgetGrid fill>
        <WidgetGrid.Item span={8}>
          <RateChart state={chartFor(state, quote)} pair={`EUR/${quote}`} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Spreads state={w.spreads} onRetry={onRetry} />
        </WidgetGrid.Item>

        {/* Left: every ECB rate. Right: smaller tables on the same column lines (subgrid). */}
        <WidgetGrid.Item span={8}>
          <RatesTable state={w.rates} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4} subgrid>
          <WidgetGrid.Item span={2}>
            <Movers state={w.movers} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={2}>
            <YearRange state={w.range} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={4}>
            <Fixings state={w.fixings} onRetry={onRetry} />
          </WidgetGrid.Item>
        </WidgetGrid.Item>
      </WidgetGrid>
    </AppShell>
  );
}

/** Evenrate logo: the "spread mark" (two bars, a long and a short one) and the lowercase wordmark. */
export function Logo() {
  return (
    <span className={styles.logo}>
      <LogoMark />
      <span className={styles.logoWord}>evenrate</span>
    </span>
  );
}

/** The spread mark alone: the collapsed nav's expand button shows it. */
export function LogoMark() {
  return (
    <svg className={styles.logoMark} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="4" width="18" height="4.5" rx="1.25" />
      <rect x="1" y="11.5" width="12" height="4.5" rx="1.25" />
    </svg>
  );
}

/** Nav footer: market status (a mock: always open) and the next ECB fixing. */
export function MarketStatus({ nextFixing }: { nextFixing: string }) {
  return (
    <div className={styles.status}>
      <span className={styles.statusOpen}>
        <span className={styles.statusDot} aria-hidden="true" />
        Markets open
      </span>
      <span className={styles.statusTerm}>
        Next ECB fixing
        <span className={styles.statusValue}>{nextFixing}</span>
      </span>
      <span className={styles.statusTerm}>Source: ECB via Frankfurter</span>
    </div>
  );
}
