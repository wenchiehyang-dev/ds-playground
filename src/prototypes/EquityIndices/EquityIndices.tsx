import { useState } from 'react';
import { Info } from 'lucide-react';
import { Delta, SidePanel, Skeleton, Sparkline, Table, WidgetGrid } from 'ds-playground';
import { AsOf, ProductShell } from '../shared/ProductShell';
import { INDICES, STOCKS, type Instrument, type Stock } from '../shared/markets';
import { changeLine, formatPrice, part, SAMPLE_AS_OF, toRanges, useSample, yearPath, type Loadable } from '../shared/sample';
import { Facts, NotReady, PickerRow, RangeChart, SymbolCell, Widget } from '../shared/widgets';
import shared from '../shared/shared.module.css';
import styles from './EquityIndices.module.css';

// Equity indices, built on the FX dashboard's template (FxDashboardV3): a picker row that picks what the chart
// shows, the chart beside a list (there: bond spreads; here: sectors), the full table beside a smaller one (there:
// movers; here: the biggest stock moves), and a side panel about the picked series. Job: "How are Europe's stock
// markets doing today, and what is driving them?" Sample prices as of the 14 Dec 2026 close (shared/markets.ts).

/** The picker: the six European benchmarks. */
const PICKER = ['SX5E', 'DAX', 'PX1', 'FTSEMIB', 'IBEX', 'SMI'];

/** Sample index facts: constituents and the three largest weights. */
const FACTS: Record<string, { members: number; top: string }> = {
  SX5E: { members: 50, top: 'ASML, SAP, LVMH' },
  DAX: { members: 40, top: 'SAP, Siemens, Allianz' },
  PX1: { members: 40, top: 'LVMH, Hermès, TotalEnergies' },
  FTSEMIB: { members: 40, top: 'Intesa Sanpaolo, Enel, UniCredit' },
  IBEX: { members: 35, top: 'Iberdrola, Inditex, Santander' },
  SMI: { members: 20, top: 'Nestlé, Roche, Novartis' },
  UKX: { members: 100, top: 'AstraZeneca, Shell, HSBC' },
  SPX: { members: 500, top: 'Apple, Microsoft, Nvidia' },
};

type IndexRow = Instrument & { points: ReturnType<typeof yearPath> };
type Sector = { sector: string; d1: number; ytd: number; count: number };
type EquityData = { indices: IndexRow[]; sectors: Sector[]; movers: Stock[] };

function build(): EquityData {
  const indices = INDICES.map((i) => ({ ...i, points: yearPath(i.symbol, i.last, i.d30, i.ytd, 0.8) }));
  const bySector = new Map<string, Stock[]>();
  for (const s of STOCKS) bySector.set(s.sector, [...(bySector.get(s.sector) ?? []), s]);
  // Equal-weighted averages of the sample stocks in each sector.
  const avg = (list: Stock[], key: 'd1' | 'ytd') => list.reduce((a, s) => a + s[key], 0) / list.length;
  const sectors = [...bySector].map(([sector, list]) => ({ sector, d1: avg(list, 'd1'), ytd: avg(list, 'ytd'), count: list.length })).sort((a, b) => b.d1 - a.d1);
  const movers = [...STOCKS].sort((a, b) => Math.abs(b.d1) - Math.abs(a.d1)).slice(0, 8);
  return { indices, sectors, movers };
}

export function EquityIndices() {
  const { state, retry } = useSample(build);
  return <EquityIndicesView state={state} onRetry={retry} />;
}

export function EquityIndicesView({ state, onRetry }: { state: Loadable<EquityData>; onRetry: () => void }) {
  const [symbol, setSymbol] = useState('SX5E');
  const indices = part(state, (d) => d.indices);
  const picked = part(indices, (list) => list.find((i) => i.symbol === symbol));

  return (
    <ProductShell
      page="equity-indices"
      title="Equity indices"
      headerActions={state.status === 'ready' ? <AsOf>{SAMPLE_AS_OF}</AsOf> : undefined}
      panel={<IndexPanel state={picked} onRetry={onRetry} />}
    >
      {/* Index picker: which index the chart and the panel show. The picked one is raised. */}
      <PickerRow
        label="Index shown in the chart"
        count={PICKER.length}
        selected={symbol}
        onSelect={setSymbol}
        state={part(indices, (list) =>
          PICKER.map((s) => list.find((i) => i.symbol === s)!).map((i) => ({ id: i.symbol, label: i.name, value: formatPrice(i.last), change: changeLine(i.last, i.d1) })),
        )}
      />

      <WidgetGrid fill>
        <WidgetGrid.Item span={8}>
          <RangeChart
            key={symbol}
            title={picked.status === 'ready' ? picked.data.name : 'Index'}
            state={part(picked, (i) => toRanges(i.points))}
            onRetry={onRetry}
            defaultRange="3M"
            emptyTitle="No index history"
          />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Widget
            title="Sectors today"
            state={part(state, (d) => d.sectors)}
            onRetry={onRetry}
            loading={<Skeleton lines={8} label="Loading sectors" />}
            emptyTitle="No sector data"
          >
            {(sectors) => (
              <Table<Sector>
                caption="European sectors, best day first: the equal-weighted 1-day and year-to-date change of the sample stocks in each"
                rows={sectors}
                getRowKey={(r) => r.sector}
                columns={[
                  { key: 'sector', header: 'Sector', render: (r) => r.sector, sortValue: (r) => r.sector },
                  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.d1} />, sortValue: (r) => r.d1 },
                  { key: 'ytd', header: 'YTD', align: 'end', render: (r) => <Delta value={r.ytd} />, sortValue: (r) => r.ytd },
                ]}
              />
            )}
          </Widget>
        </WidgetGrid.Item>

        <WidgetGrid.Item span={8}>
          <Widget
            title={indices.status === 'ready' ? `Indices · ${indices.data.length}` : 'Indices'}
            state={indices}
            onRetry={onRetry}
            loading={<Skeleton lines={10} label="Loading indices" />}
            emptyTitle="No indices yet"
          >
            {(rows) => (
              <Table<IndexRow>
                caption="Equity indices: last level, 1-day, 30-day and year-to-date change, and the 30-day trend"
                rows={rows}
                getRowKey={(r) => r.symbol}
                rowHeight="tall"
                columns={[
                  { key: 'symbol', header: 'Index', render: (r) => <SymbolCell symbol={r.symbol} name={r.name} logo={r.logo} category={4} />, sortValue: (r) => r.name },
                  { key: 'last', header: 'Last', align: 'end', render: (r) => <span className={shared.num}>{formatPrice(r.last)}</span>, sortValue: (r) => r.last },
                  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.d1} />, sortValue: (r) => r.d1 },
                  { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.d30} />, sortValue: (r) => r.d30 },
                  { key: 'ytd', header: 'YTD', align: 'end', render: (r) => <Delta value={r.ytd} />, sortValue: (r) => r.ytd },
                  {
                    key: 'trend',
                    header: '30D trend',
                    align: 'end',
                    // Colored by the 30-day change (the 30D column), dotted where the 30 days started.
                    render: (r) => (
                      <span className={shared.trend}>
                        <Sparkline points={r.points.slice(-22)} label={`${r.name}, last 30 days`} height={16} tone="change" baseline />
                      </span>
                    ),
                  },
                ]}
              />
            )}
          </Widget>
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Widget
            title="Biggest stock moves"
            state={part(state, (d) => d.movers)}
            onRetry={onRetry}
            loading={<Skeleton lines={8} label="Loading moves" />}
            emptyTitle="No moves yet"
          >
            {(rows) => (
              <Table<Stock>
                caption="European stocks with the biggest 1-day moves, up or down"
                rows={rows}
                getRowKey={(r) => r.symbol}
                columns={[
                  { key: 'name', header: 'Stock', render: (r) => <abbr title={r.venue} className={styles.plain}>{r.name}</abbr>, sortValue: (r) => r.name },
                  { key: 'last', header: 'Last', align: 'end', render: (r) => formatPrice(r.last), sortValue: (r) => r.last },
                  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.d1} />, sortValue: (r) => r.d1 },
                ]}
              />
            )}
          </Widget>
        </WidgetGrid.Item>
      </WidgetGrid>
    </ProductShell>
  );
}

/** The picked index in figures. One SidePanel for every state, so collapsing or resizing it survives loading. */
function IndexPanel({ state, onRetry }: { state: Loadable<IndexRow>; onRetry: () => void }) {
  return (
    <SidePanel title={state.status === 'ready' ? state.data.name : 'Index'} icon={Info}>
      {state.status === 'ready' ? (
        <IndexFacts index={state.data} />
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={10} label="Loading index facts" />} emptyTitle="No index picked" />
      )}
    </SidePanel>
  );
}

function IndexFacts({ index }: { index: IndexRow }) {
  const values = index.points.map((p) => p.value);
  const facts = FACTS[index.symbol];
  const previous = index.last / (1 + index.d1 / 100);
  return (
    <div className={styles.panel}>
      <Facts
        label={`${index.name} in figures`}
        rows={[
          { term: 'Last', value: formatPrice(index.last) },
          { term: 'Previous close', value: formatPrice(previous) },
          { term: '1-day change', value: <Delta value={index.last - previous} format="number" decimals={2} percentChange={index.d1} /> },
          { term: '52-week low', value: formatPrice(Math.min(...values)) },
          { term: '52-week high', value: formatPrice(Math.max(...values)) },
          { term: 'Year to date', value: <Delta value={index.ytd} /> },
          { term: 'Constituents', value: facts?.members ?? '–' },
        ]}
      />
      {facts && (
        <p className={styles.note}>
          Largest weights: {facts.top}. {index.venue.split(' · ')[0]}. Sample values, not live.
        </p>
      )}
    </div>
  );
}
