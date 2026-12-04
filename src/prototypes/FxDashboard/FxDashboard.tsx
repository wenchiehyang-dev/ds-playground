import { AppShell, WidgetGrid } from 'ds-playground';
import { buildWidgets, useFxData, type FxData, type Loadable } from './data';
import { ChatPanel } from './ChatPanel';
import { Converter, CrossRates, Fixings, KpiTile, Movers, RateChart, RatesTable, YearRange } from './widgets';

// Job: "Where is the euro today, and how did it get here?" EUR/USD, the headline number, sits top-left.
// Data flow: useFxData() (fetch) → buildWidgets() (calculations) → one Loadable prop per widget.
// Layout: AppShell (frame, scrolling) + WidgetGrid (12 columns, one gap) + SidePanel (chat). No page CSS.

export function FxDashboard() {
  const { state, retry } = useFxData();
  return <FxDashboardView state={state} onRetry={retry} />;
}

/** The screen for a given data state. Variants render it with a fixed state. */
export function FxDashboardView({ state, onRetry }: { state: Loadable<FxData>; onRetry: () => void }) {
  const w = buildWidgets(state);
  const meta = ['ECB reference rates', 'Base EUR', ...(w.asOf.status === 'ready' ? [w.asOf.data] : [])].join(' · ');

  return (
    <AppShell
      data-density="compact"
      header={<AppShell.Header title="Euro FX rates" meta={meta} />}
      panel={<ChatPanel state={w.chat} onRetry={onRetry} />}
    >
      <WidgetGrid>
        {w.kpis.map((kpi, i) => (
          <WidgetGrid.Item key={w.kpiPairs[i]} span={2}>
            <KpiTile pair={w.kpiPairs[i]} state={kpi} onRetry={onRetry} />
          </WidgetGrid.Item>
        ))}
      </WidgetGrid>

      {/* Left: every ECB rate. Right: smaller widgets on the same column lines (subgrid). */}
      <WidgetGrid fill>
        <WidgetGrid.Item span={7}>
          <RatesTable state={w.rates} onRetry={onRetry} />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={5} subgrid>
          <WidgetGrid.Item span={5}>
            <RateChart state={w.chart} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={5}>
            <CrossRates state={w.cross} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={2}>
            <Movers state={w.movers} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={3}>
            <YearRange state={w.range} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={2}>
            <Converter state={w.converter} onRetry={onRetry} />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={3}>
            <Fixings state={w.fixings} onRetry={onRetry} />
          </WidgetGrid.Item>
        </WidgetGrid.Item>
      </WidgetGrid>
    </AppShell>
  );
}
