import { useState } from 'react';
import { Skeleton, Stat, WidgetGrid } from 'ds-playground';
import { AsOf, FixingStatus, ProductShell } from '../shared/ProductShell';
import { chartFor, useFxData, type FxData, type Loadable, type Quote } from '../shared/fxData';
import { AssistantPanel } from './AssistantPanel';
import { buildV3 } from './data';
import { Fixings, Movers, RateChart, RatesTable, Spreads, YearRange } from './widgets';
import styles from './FxDashboardV3.module.css';

// Rebuild of Wen's hand-adjusted Figma "v3 · FX dashboard" (node 55:2823, 14 Dec 2026), product "Evenrate".
// Job: "Where is the euro today, and how did it get here?" The pair picker (top-left) picks what the chart shows.
// Frame: the shared ProductShell (AppShell frame="flat", the product's SideNav and TopNav), widgets as outlined
// cards in WidgetGrids. Rates: live ECB data via the FX dashboard's data layer.

export function FxDashboardV3() {
  const { state, retry } = useFxData();
  return <FxDashboardV3View state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardV3View({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const [quote, setQuote] = useState<Quote>('USD');
  const w = buildV3(state);

  return (
    <ProductShell
      page="fx-dashboard-v3"
      title="Euro FX rates"
      headerActions={w.asOf.status === 'ready' ? <AsOf>{w.asOf.data}</AsOf> : undefined}
      status={<FixingStatus nextFixing={w.nextFixing.status === 'ready' ? w.nextFixing.data : '–'} />}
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
    </ProductShell>
  );
}
