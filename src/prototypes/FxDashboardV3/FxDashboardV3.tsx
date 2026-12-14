import { useState } from 'react';
import { ArrowLeftRight, Bell, Euro, LayoutDashboard, Search, Settings, Table2 } from 'lucide-react';
import { AppShell, Avatar, Button, Delta, SideNav, Skeleton, Stat, TextField, TopNav, WidgetGrid } from 'ds-playground';
import { buildWidgets, chartFor, useFxData, type FxData, type Kpi, type Loadable, type Quote } from '../FxDashboard/data';
import { Converter, CrossRates, Fixings, Movers, RateChart, RatesTable, WidgetElevation, YearRange } from '../FxDashboard/widgets';
import { AssistantPanel } from './AssistantPanel';
import styles from './FxDashboardV3.module.css';

// Rebuild of the Figma reference "v3 · FX dashboard · TradingView style" (7 Dec 2026).
// Job: "Where is the euro today, and how did it get here?" The picked pair's rate is the hero, top-left.
// Frame: AppShell frame="flat" (top bar, side nav, assistant panel divided by separator lines), widgets as
// flat sections (Card elevation="flat"). Data, calculations and most widgets come from the FX dashboard.

const NAV = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'rates', label: 'Rates', icon: Table2 },
  { value: 'converter', label: 'Converter', icon: ArrowLeftRight },
  { value: 'alerts', label: 'Alerts', icon: Bell },
  { value: 'settings', label: 'Settings', icon: Settings },
];

const LINKS = [
  { value: 'markets', label: 'Markets' },
  { value: 'screener', label: 'Screener' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'news', label: 'News' },
];

export function FxDashboardV3() {
  const { state, retry } = useFxData();
  return <FxDashboardV3View state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardV3View({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const [quote, setQuote] = useState<Quote>('USD');
  const [section, setSection] = useState('overview');
  const [link, setLink] = useState('markets');
  const w = buildWidgets(state);
  const kpis = w.kpis.map((k) => (k.status === 'ready' ? k.data : null));
  const picked = kpis.find((k) => k?.code === quote) ?? null;
  const meta = ['ECB reference rates', 'Base EUR', ...(w.asOf.status === 'ready' ? [w.asOf.data] : [])].join(' · ');

  return (
    <AppShell
      data-density="compact"
      frame="flat"
      topBar={
        <TopNav
          productName="Euro Desk"
          productIcon={Euro}
          search={<TextField label="Search pairs and currencies" hideLabel icon={Search} placeholder="Search pairs and currencies" />}
          links={LINKS}
          value={link}
          onChange={setLink}
          actions={
            <>
              <Button variant="ghost" size="sm" icon={Bell} iconOnly aria-label="Notifications" />
              <Avatar initials="WY" name="Your account" />
            </>
          }
        />
      }
      nav={
        <SideNav
          aria-label="FX monitor"
          collapsible
          items={NAV}
          value={section}
          onChange={setSection}
          header={
            <div className={styles.navHeader}>
              <span className={styles.navTitle}>FX monitor</span>
              <span className={styles.subtle}>ECB reference rates</span>
            </div>
          }
          footer="Data: ECB via Frankfurter"
        />
      }
      header={<AppShell.Header title="Euro FX rates" meta={meta} />}
      panel={<AssistantPanel state={w.chat} rates={w.rates} asOf={w.asOf} onRetry={onRetry} onShowPair={setQuote} />}
    >
      <WidgetElevation.Provider value="flat">
        <WidgetGrid>
          <WidgetGrid.Item span={12}>
            <Hero kpi={picked} loading={state.status === 'loading'} />
          </WidgetGrid.Item>
          {/* Pair picker: which pair the hero and the chart show. */}
          <WidgetGrid.Item span={12}>
            <div role="group" aria-label="Pair shown in the chart" className={styles.pairs}>
              {w.kpis.map((k, i) =>
                k.status === 'ready' ? (
                  <Stat
                    key={k.data.code}
                    label={k.data.pair}
                    value={k.data.rate}
                    change={k.data.change}
                    selected={k.data.code === quote}
                    onSelect={() => setQuote(k.data.code)}
                  />
                ) : (
                  <div key={w.kpiPairs[i]} className={styles.pairPlaceholder}>
                    <span className={styles.subtle}>{w.kpiPairs[i]}</span>
                    {k.status === 'loading' && <Skeleton lines={2} />}
                  </div>
                ),
              )}
            </div>
          </WidgetGrid.Item>
        </WidgetGrid>

        <WidgetGrid>
          <WidgetGrid.Item span={8}>
            <RateChart state={chartFor(state, quote)} pair={`EUR/${quote}`} onRetry={onRetry} height={220} valueAxis="right" />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={4}>
            <Converter state={w.converter} onRetry={onRetry} />
          </WidgetGrid.Item>
        </WidgetGrid>

        {/* Left: every ECB rate. Right: smaller tables on the same column lines (subgrid). */}
        <WidgetGrid fill>
          <WidgetGrid.Item span={6}>
            <RatesTable state={w.rates} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={6} subgrid>
            <WidgetGrid.Item span={6}>
              <CrossRates state={w.cross} onRetry={onRetry} />
            </WidgetGrid.Item>
            <WidgetGrid.Item span={3}>
              <Movers state={w.movers} onRetry={onRetry} />
            </WidgetGrid.Item>
            <WidgetGrid.Item span={3}>
              <YearRange state={w.range} onRetry={onRetry} />
            </WidgetGrid.Item>
            <WidgetGrid.Item span={6}>
              <Fixings state={w.fixings} onRetry={onRetry} />
            </WidgetGrid.Item>
          </WidgetGrid.Item>
        </WidgetGrid>
      </WidgetElevation.Provider>
    </AppShell>
  );
}

/** The answer to the screen's question: the picked pair's rate, its 1-day change and when the ECB fixed it. */
function Hero({ kpi, loading }: { kpi: Kpi | null; loading: boolean }) {
  if (!kpi) {
    return <div className={styles.hero}>{loading ? <Skeleton lines={1} label="Loading rate" /> : null}</div>;
  }
  const unit = kpi.pair.split('/')[1];
  return (
    <p className={styles.hero}>
      <span className={styles.heroPair}>{kpi.pair}</span>
      <span className={styles.heroValue}>{kpi.rate}</span>
      <span className={styles.heroUnit}>{unit}</span>
      <Delta className={styles.heroChange} value={kpi.change1d} format="number" decimals={4} percentChange={kpi.change1dPct} />
    </p>
  );
}
