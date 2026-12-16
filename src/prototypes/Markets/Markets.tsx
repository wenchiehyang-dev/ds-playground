import { useContext } from 'react';
import { Newspaper } from 'lucide-react';
import { Button, Delta, SidePanel, Skeleton, Sparkline, Stat, StateMessage, SymbolLogo, Table, WidgetGrid } from 'ds-playground';
import { ViewerContext } from '../../viewerContext';
import { AsOf, ProductShell } from '../shared/ProductShell';
import { buildWidgets, CURRENCY_NAMES, formatRate, useFxData, type FxData, type Quote, type RateRow } from '../shared/fxData';
import { INDICES, NEWS, type Instrument, type NewsStory } from '../shared/markets';
import { changeLine, formatPrice, part, SAMPLE_AS_OF, toRanges, yearPath, type Loadable } from '../shared/sample';
import { NotReady, RangeChart, SymbolCell, Widget } from '../shared/widgets';
import shared from '../shared/shared.module.css';
import styles from './Markets.module.css';

// Markets: the home page over every market (Wen, 16 Dec 2026). Euro FX rates and Equity indices sit under it and
// show a breadcrumb back here. Job: "How are my markets doing today, and where should I look closer?"
// Headline numbers first (three euro pairs, three benchmarks), then one flagship chart per market, then a short
// table per market with a way into its page; the latest headlines in the panel. FX: live ECB rates (same data layer
// as Euro FX rates); indices and news: samples as of the 14 Dec 2026 close (shared/markets.ts).

/** The euro pairs on the home page: the most traded ones. */
const FX_QUOTES: Quote[] = ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK'];
/** The benchmarks in the headline row. */
const HEADLINE_INDICES = ['SX5E', 'DAX', 'PX1'];
const HEADLINES = 6;
/** When the sample index prices are from (shared/sample.ts SAMPLE_AS_OF). */
const INDICES_CLOSE = SAMPLE_AS_OF.split(' · ')[1];

type IndexRow = Instrument & { points: ReturnType<typeof yearPath> };
export type MarketsData = { fx: FxData; rates: RateRow[]; asOf: string; indices: IndexRow[]; news: NewsStory[] };

function withSamples(fx: Loadable<FxData>): Loadable<MarketsData> {
  if (fx.status !== 'ready') return fx;
  const w = buildWidgets(fx);
  if (w.rates.status !== 'ready') return w.rates;
  const rates = FX_QUOTES.map((q) => (w.rates.status === 'ready' ? w.rates.data.find((r) => r.code === q) : undefined)).filter((r): r is RateRow => !!r);
  return {
    status: 'ready',
    data: {
      fx: fx.data,
      rates,
      asOf: w.asOf.status === 'ready' ? w.asOf.data : '',
      indices: INDICES.map((i) => ({ ...i, points: yearPath(i.symbol, i.last, i.d30, i.ytd, 0.8) })),
      news: [...NEWS].sort((a, b) => a.minutesAgo - b.minutesAgo).slice(0, HEADLINES),
    },
  };
}

export function Markets() {
  const { state, retry } = useFxData();
  return <MarketsView state={withSamples(state)} onRetry={retry} />;
}

export function MarketsView({ state, onRetry }: { state: Loadable<MarketsData>; onRetry: () => void }) {
  const viewer = useContext(ViewerContext);
  const open = (slug: string) => viewer?.open(slug);
  const rates = part(state, (d) => d.rates);
  const indices = part(state, (d) => d.indices);
  const usd = part(state, (d) => d.fx.series.USD);
  const sx5e = part(indices, (list) => list.find((i) => i.symbol === 'SX5E'));

  const goTo = (slug: string, label: string) => (
    <Button variant="ghost" size="sm" onClick={() => open(slug)}>
      {label}
    </Button>
  );

  return (
    <ProductShell
      page="markets"
      title="Markets"
      headerActions={state.status === 'ready' ? <AsOf>{`ECB rates ${state.data.asOf.split(' · ')[0].replace(/^As of/, 'as of')} · indices and news: samples, ${INDICES_CLOSE}`}</AsOf> : undefined}
      panel={<HeadlinesPanel state={part(state, (d) => d.news)} onRetry={onRetry} onAll={() => open('news')} />}
    >
      {/* Headline numbers: three euro pairs, then three benchmarks. */}
      <WidgetGrid role="group" aria-label="Headline rates and indices">
        {FX_QUOTES.slice(0, 3).map((q) => (
          <WidgetGrid.Item key={q} span={2}>
            <Headline
              label={`EUR/${q}`}
              state={part(rates, (list) => list.find((r) => r.code === q))}
              render={(r: RateRow) => ({ value: formatRate(r.rate), change: changeLine(r.rate, r.change1dPct, 4) })}
            />
          </WidgetGrid.Item>
        ))}
        {HEADLINE_INDICES.map((s) => (
          <WidgetGrid.Item key={s} span={2}>
            <Headline
              label={INDICES.find((i) => i.symbol === s)?.name ?? s}
              state={part(indices, (list) => list.find((i) => i.symbol === s))}
              render={(i: IndexRow) => ({ value: formatPrice(i.last), change: changeLine(i.last, i.d1) })}
            />
          </WidgetGrid.Item>
        ))}
      </WidgetGrid>

      <WidgetGrid fill>
        {/* One flagship chart per market. */}
        <WidgetGrid.Item span={6}>
          <RangeChart title="EUR/USD" state={part(usd, (points) => toRanges(points))} onRetry={onRetry} decimals={4} defaultRange="3M" emptyTitle="No rate history" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={6}>
          <RangeChart title="Euro Stoxx 50" state={part(sx5e, (i) => toRanges(i.points))} onRetry={onRetry} defaultRange="3M" emptyTitle="No index history" />
        </WidgetGrid.Item>

        {/* A short table per market, with the way into its page. */}
        <WidgetGrid.Item span={6}>
          <Widget
            title="Euro FX rates"
            actions={goTo('fx-dashboard-v3', 'All rates')}
            state={rates}
            onRetry={onRetry}
            loading={<Skeleton lines={8} label="Loading rates" />}
            emptyTitle="No rates yet"
          >
            {(rows) => (
              <Table<RateRow>
                caption="Major euro pairs: ECB reference rate, 1-day and 30-day change, and the 30-day trend"
                rows={rows}
                getRowKey={(r) => r.code}
                columns={[
                  { key: 'pair', header: 'Pair', render: (r) => <abbr title={CURRENCY_NAMES[r.code]} className={styles.plain}>EUR/{r.code}</abbr>, sortValue: (r) => r.code },
                  { key: 'rate', header: 'Rate', align: 'end', render: (r) => <span className={shared.num}>{formatRate(r.rate)}</span>, sortValue: (r) => r.rate },
                  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
                  { key: 'd30', header: '30D', align: 'end', render: (r) => <Delta value={r.change30dPct} />, sortValue: (r) => r.change30dPct },
                  {
                    key: 'trend',
                    header: '30D trend',
                    align: 'end',
                    render: (r) => (
                      <span className={shared.trend}>
                        <Sparkline points={r.points30} label={`EUR/${r.code}, last 30 days`} height={16} tone="change" baseline />
                      </span>
                    ),
                  },
                ]}
              />
            )}
          </Widget>
        </WidgetGrid.Item>
        <WidgetGrid.Item span={6}>
          <Widget
            title="Equity indices"
            actions={goTo('equity-indices', 'All indices')}
            state={indices}
            onRetry={onRetry}
            loading={<Skeleton lines={8} label="Loading indices" />}
            emptyTitle="No indices yet"
          >
            {(rows) => (
              <Table<IndexRow>
                caption="Equity indices: last level, 1-day and year-to-date change, and the 30-day trend"
                rows={rows}
                getRowKey={(r) => r.symbol}
                columns={[
                  { key: 'symbol', header: 'Index', render: (r) => <SymbolCell symbol={r.symbol} name={r.name} logo={r.logo} category={4} />, sortValue: (r) => r.name },
                  { key: 'last', header: 'Last', align: 'end', render: (r) => <span className={shared.num}>{formatPrice(r.last)}</span>, sortValue: (r) => r.last },
                  { key: 'd1', header: '1D', align: 'end', render: (r) => <Delta value={r.d1} />, sortValue: (r) => r.d1 },
                  { key: 'ytd', header: 'YTD', align: 'end', render: (r) => <Delta value={r.ytd} />, sortValue: (r) => r.ytd },
                  {
                    key: 'trend',
                    header: '30D trend',
                    align: 'end',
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
      </WidgetGrid>
    </ProductShell>
  );
}

/** A headline number (not a picker: it doesn't select anything), with its own loading and missing states. */
function Headline<T>({ label, state, render }: { label: string; state: Loadable<T>; render: (data: T) => { value: string; change: { value: string; direction: 'up' | 'down' | 'flat' } } }) {
  if (state.status === 'ready') {
    const { value, change } = render(state.data);
    return <Stat label={label} value={value} change={change} layout="inline" />;
  }
  return (
    <div className={shared.pickerPlaceholder}>
      <span className={styles.headlineLabel}>{label}</span>
      {state.status === 'loading' ? <Skeleton lines={1} label={`Loading ${label}`} /> : <span className={styles.headlineLabel}>–</span>}
    </div>
  );
}

/** The latest headlines, newest first, and the way to all news. One SidePanel for every state. */
function HeadlinesPanel({ state, onRetry, onAll }: { state: Loadable<NewsStory[]>; onRetry: () => void; onAll: () => void }) {
  return (
    <SidePanel title="Latest news" icon={Newspaper}>
      {state.status === 'ready' ? (
        <div className={styles.panel}>
          <ul className={shared.list} aria-label="Latest headlines, newest first">
            {state.data.map((s) => (
              <li key={s.id} className={shared.listRow}>
                <SymbolLogo symbol={s.symbol} {...s.logo} />
                <span className={shared.rowMain}>
                  <span className={shared.rowMeta}>
                    {s.topic} · {s.when}
                  </span>
                  <span className={shared.rowTitle}>{s.headline}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button variant="secondary" size="sm" onClick={onAll}>
            All news
          </Button>
        </div>
      ) : state.status === 'empty' ? (
        <StateMessage tone="empty" title="No news yet" description="Headlines about your markets show up here." />
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={<Skeleton lines={10} label="Loading headlines" />} errorTitle="Couldn't load the markets" emptyTitle="No news yet" />
      )}
    </SidePanel>
  );
}
