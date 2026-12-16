import type { MouseEvent, ReactNode } from 'react';
import { ArrowUpDown, ChartPie, EllipsisVertical, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Delta, iconProps, RingChart, Skeleton, Sparkline, Stat, StateMessage, SymbolLogo, Table, Tag, type IconComponent } from 'ds-playground';
import type { Loadable } from '../shared/fxData';
import {
  formatLevel,
  formatLevelShort,
  formatPct,
  formatPrice,
  formatVolume,
  groupName,
  kindCategory,
  type Alert,
  type Distribution,
  type NewsItem,
  type SummaryPoint,
  type WatchRow,
} from './data';
import styles from './Watchlist.module.css';

// Watchlist widgets: outlined cards (Card, default density) in a flat frame, like FxDashboardV3.
// Each gets its own Loadable and renders loading, error, empty or data.

export function NotReady<T>({ state, onRetry, loading, emptyTitle, emptyDescription }: {
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
}) {
  if (state.status === 'loading') return <>{loading}</>;
  if (state.status === 'error') {
    return (
      <StateMessage
        tone="error"
        title="Couldn't load prices"
        description={state.message}
        action={<Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>}
      />
    );
  }
  if (state.status === 'empty') {
    return <StateMessage tone="empty" title={emptyTitle} description={emptyDescription ?? 'Add a symbol to follow it here.'} />;
  }
  return null;
}

function Widget<T>({ title, icon, badge, actions, menu = false, state, onRetry, loading, emptyTitle, emptyDescription, footer, children }: {
  title: string;
  /** An icon before the title (Card `icon`). */
  icon?: IconComponent;
  /** A badge after the title, e.g. "Beta". */
  badge?: ReactNode;
  actions?: ReactNode;
  /** A "More actions" menu button, top-right after the actions (a mock: no menu opens). */
  menu?: boolean;
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  /** Card footer, pinned to the bottom; shown once the data is ready (e.g. the AI disclaimer). */
  footer?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  const ready = state.status === 'ready';
  const more = menu && <Button variant="ghost" size="sm" icon={EllipsisVertical} iconOnly aria-label={`${title}: more actions`} />;
  return (
    <Card
      title={badge ? <>{title} {badge}</> : title}
      icon={icon}
      actions={ready && (actions || more) ? <>{actions}{more}</> : undefined}
      footer={ready ? footer : undefined}
      fullWidth
    >
      {state.status === 'ready' ? (
        children(state.data)
      ) : (
        <NotReady state={state} onRetry={onRetry} loading={loading} emptyTitle={emptyTitle} emptyDescription={emptyDescription} />
      )}
    </Card>
  );
}

/** "15.20 (+2.42%)": the Stat change line, unsigned absolute change and signed percent. */
const changeLine = (r: WatchRow) => ({
  value: `${formatPrice(Math.abs(r.change1d), r.decimals)} (${formatPct(r.change1dPct)})`,
  direction: r.change1dPct > 0 ? ('up' as const) : r.change1dPct < 0 ? ('down' as const) : ('flat' as const),
});

export const NoAlerts = () => <StateMessage tone="empty" title="No alerts set" description="Set a price level on a symbol to hear when it gets close." />;

export const StatusBadge = ({ alert }: { alert?: Alert }) =>
  alert?.status === 'triggered' ? <Badge variant="neutral">Triggered</Badge> : alert?.status === 'near' ? <Badge variant="neutral">Near</Badge> : null;

/** Logo and tag: how a symbol is shown in the table. A large logo (30px) and a small tag, 12px apart (Figma). */
const SymbolMark = ({ row }: { row: Pick<WatchRow, 'symbol' | 'logo' | 'kind'> }) => (
  <span className={styles.symbol}>
    <SymbolLogo symbol={row.symbol} {...row.logo} size="lg" />
    <Tag category={kindCategory(row.kind)} size="sm">{row.symbol}</Tag>
  </span>
);

const SINGULAR = { stock: 'Stock', index: 'Index', future: 'Future', forex: 'Forex', crypto: 'Crypto' } as const;


// --- Headline: the biggest move today -----------------------------------------------------------

export function BiggestMove({ state, onRetry }: { state: Loadable<WatchRow>; onRetry: () => void }) {
  return (
    <Widget title="Biggest move today" menu state={state} onRetry={onRetry} loading={<Skeleton lines={3} label="Loading moves" />} emptyTitle="Nothing watched yet">
      {(top) => (
        <div className={styles.biggest}>
          <div className={styles.biggestHead}>
            <SymbolLogo symbol={top.symbol} {...top.logo} />
            <div className={styles.biggestName}>
              <span className={styles.instrument}>{top.name}</span>
              <span className={styles.venue}>{SINGULAR[top.kind]} · {top.venue}</span>
            </div>
          </div>
          <Stat label="Last price" value={formatPrice(top.price, top.decimals)} change={changeLine(top)} size="lg" />
        </div>
      )}
    </Widget>
  );
}

// --- Symbol distribution by asset class ------------------------------------------------------------

export function SymbolDistribution({ state, onRetry }: { state: Loadable<Distribution>; onRetry: () => void }) {
  return (
    <Widget
      title="Symbol distribution"
      menu
      state={state}
      onRetry={onRetry}
      loading={<Skeleton variant="block" height={144} label="Loading distribution" />}
      emptyTitle="Nothing watched yet"
    >
      {(parts) => (
        <RingChart
          size={144}
          label="Watched symbols by asset class"
          segments={parts.map((p) => ({ label: p.label, value: p.count, category: p.category }))}
          centerValue={String(parts.reduce((s, p) => s + p.count, 0))}
          centerLabel="symbols"
        />
      )}
    </Widget>
  );
}

// --- AI summary (mock: written from the numbers) -------------------------------------------------

/** What each summary point is about: the day's moves, the asset classes, the alert levels. */
const TOPIC_ICON = { moves: ArrowUpDown, classes: ChartPie } as const;

export function AiSummary({ state, onRetry, sourceNote }: { state: Loadable<SummaryPoint[]>; onRetry: () => void; sourceNote: string | null }) {
  return (
    <Widget
      title="AI summary"
      icon={Sparkles}
      badge={<Badge variant="neutral">Beta</Badge>}
      menu
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={5} label="Writing summary" />}
      emptyTitle="Nothing to summarize"
      footer={<p className={styles.disclaimer}>{sourceNote} AI summaries can be wrong. Not investment advice.</p>}
    >
      {(points) => (
        <ul className={styles.summaryList}>
          {points.map((p) => {
            const Icon = TOPIC_ICON[p.topic];
            return (
              <li key={p.topic} className={styles.summaryPoint}>
                <Icon {...iconProps} className={styles.summaryIcon} />
                <span className={styles.summaryText}>{p.text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </Widget>
  );
}

// --- News about watched symbols ------------------------------------------------------------------

/** Mock: the articles don't exist, so a link only shows where reading would start. */
const noNavigation = (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault();

export function News({ state, onRetry }: { state: Loadable<NewsItem[]>; onRetry: () => void }) {
  return (
    <Widget
      title="News"
      actions={<Button variant="ghost" size="sm">View all</Button>}
      menu
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={8} label="Loading news" />}
      emptyTitle="No news yet"
      emptyDescription="Headlines about your symbols show up here."
    >
      {(items) => (
        <ul className={styles.news} aria-label="Latest news about watched symbols">
          {items.slice(0, 2).map((n) => (
            <li key={n.id} className={styles.newsItem}>
              <span className={styles.newsMeta}>
                <SymbolLogo symbol={n.symbol} {...n.logo} />
                {n.when} · {n.source}
              </span>
              <a className={styles.newsLink} href={`#news-${n.id}`} onClick={noNavigation}>
                {n.headline}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Widget>
  );
}

// --- Every watched symbol, grouped by asset class ---------------------------------------------------

export function WatchTable({ state, onRetry }: { state: Loadable<WatchRow[]>; onRetry: () => void }) {
  return (
    <Widget
      title={state.status === 'ready' ? `Watchlist · ${state.data.length}` : 'Watchlist'}
      actions={<Button icon={Plus}>Add symbol</Button>}
      state={state}
      onRetry={onRetry}
      loading={<Skeleton lines={16} label="Loading watchlist" />}
      emptyTitle="Nothing watched yet"
    >
      {(rows) => (
        <Table<WatchRow>
          caption="Watched symbols grouped by asset class and where the prices come from (live, ECB daily or sample), biggest 1-day move first in each group: market, last price, change, change in percent, volume, 30-day trend and alert level. Groups can be collapsed; columns can be reordered with Alt and the arrow keys."
          rows={rows}
          getRowKey={(r) => r.symbol}
          groupBy={groupName}
          collapsibleGroups
          reorderable
          rowHeight="tall"
          columns={[
            { key: 'symbol', header: 'Symbol', render: (r) => <SymbolMark row={r} />, sortValue: (r) => r.symbol },
            { key: 'name', header: 'Name', render: (r) => <span className={styles.name}>{r.name}</span>, sortValue: (r) => r.name },
            {
              key: 'market',
              header: 'Market',
              // Each part stays whole ("Euronext Amsterdam"), so a narrow table breaks only between parts.
              render: (r) => (
                <span className={styles.market}>
                  {r.venue.split(' · ').map((part, i) => (
                    <span key={part} className={styles.marketPart}>{i > 0 ? `· ${part}` : part}</span>
                  ))}
                </span>
              ),
              sortValue: (r) => r.venue,
            },
            { key: 'price', header: 'Last', align: 'end', render: (r) => <span className={styles.last}>{formatPrice(r.price, r.decimals)}</span>, sortValue: (r) => r.price },
            { key: 'chg', header: 'Chg', align: 'end', render: (r) => <Delta value={r.change1d} format="number" decimals={r.decimals} />, sortValue: (r) => r.change1d },
            { key: 'chgPct', header: 'Chg%', align: 'end', render: (r) => <Delta value={r.change1dPct} />, sortValue: (r) => r.change1dPct },
            {
              key: 'volume',
              header: 'Volume',
              align: 'end',
              render: (r) => <span className={r.volume === undefined ? styles.subtle : undefined}>{formatVolume(r.volume)}</span>,
              sortValue: (r) => r.volume ?? -1,
            },
            {
              key: 'trend',
              header: '30D trend',
              align: 'end',
              // Colored by the 30-day change, with a dotted line where the 30 days started. "–" when a live row's
              // history didn't load.
              render: (r) =>
                r.change30dPct === null ? (
                  <span className={styles.subtle}>–</span>
                ) : (
                  <span className={styles.trend}>
                    <Sparkline points={r.points30} label={`${r.name}, last 30 days, ${formatPct(r.change30dPct)}`} height={16} tone="change" baseline />
                  </span>
                ),
              sortValue: (r) => r.change30dPct ?? Number.NEGATIVE_INFINITY,
            },
            {
              key: 'alert',
              header: 'Alert',
              align: 'end',
              render: (r) =>
                r.alert ? (
                  <abbr title={formatLevel(r.alert, r.decimals)} className={styles.level}>{formatLevelShort(r.alert, r.decimals)}</abbr>
                ) : (
                  <span className={styles.subtle}>None</span>
                ),
              // Nearest level first; symbols without an alert last.
              sortValue: (r) => r.alert?.distancePct ?? Number.MAX_VALUE,
            },
          ]}
        />
      )}
    </Widget>
  );
}
