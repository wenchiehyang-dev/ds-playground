import type { ReactNode } from 'react';
import { EllipsisVertical } from 'lucide-react';
import {
  Button,
  Card,
  Delta,
  LineChart,
  Skeleton,
  Stat,
  StateMessage,
  SymbolLogo,
  Tabs,
  Tag,
  WidgetGrid,
  type ChartPoint,
  type IconComponent,
  type SymbolLogoProps,
} from 'ds-playground';
import { formatPrice, type Loadable } from './sample';
import styles from './shared.module.css';

// Widgets every screen builds from: an outlined Card (default density) with loading, error and empty states,
// a chart with a range switch, a picker row of Stats, a label/value list and a symbol cell.

export function NotReady<T>({
  state,
  onRetry,
  loading,
  emptyTitle,
  emptyDescription,
  errorTitle = "Couldn't load prices",
}: {
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  errorTitle?: string;
}) {
  if (state.status === 'loading') return <>{loading}</>;
  if (state.status === 'error') {
    return (
      <StateMessage
        tone="error"
        title={errorTitle}
        description={state.message}
        action={<Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>}
      />
    );
  }
  if (state.status === 'empty') return <StateMessage tone="empty" title={emptyTitle} description={emptyDescription} />;
  return null;
}

export type WidgetProps<T> = {
  title: string;
  icon?: IconComponent;
  /** A Badge after the title. */
  badge?: ReactNode;
  /** Shown once the data is ready. */
  actions?: ReactNode;
  /** A "More actions" ghost button, top-right (a mock: no menu opens). */
  menu?: boolean;
  state: Loadable<T>;
  onRetry: () => void;
  loading: ReactNode;
  emptyTitle: string;
  emptyDescription?: string;
  errorTitle?: string;
  footer?: ReactNode;
  children: (data: T) => ReactNode;
};

export function Widget<T>({ title, icon, badge, actions, menu, state, onRetry, loading, emptyTitle, emptyDescription, errorTitle, footer, children }: WidgetProps<T>) {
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
        <NotReady state={state} onRetry={onRetry} loading={loading} emptyTitle={emptyTitle} emptyDescription={emptyDescription} errorTitle={errorTitle} />
      )}
    </Card>
  );
}

// --- Chart with a range switch ----------------------------------------------------------------------

export type Range = { key: string; label: string; points: ChartPoint[] };

/**
 * One series over a few ranges (e.g. 1M / 3M / 1Y), value axis on the right. Low, high and the change shown are
 * those of the range on screen, so the headline change always covers the chart's period.
 */
export function RangeChart({
  title,
  state,
  onRetry,
  decimals = 2,
  unit = '',
  defaultRange,
  height = 220,
  change = 'percent',
  emptyTitle = 'No history yet',
  loadingLabel = 'Loading chart',
}: {
  title: string;
  state: Loadable<Range[]>;
  onRetry: () => void;
  decimals?: number;
  /** After values, e.g. "%". */
  unit?: string;
  defaultRange?: string;
  height?: number;
  /** percent = change in % (prices); bps = change in basis points (yields, rates in %). */
  change?: 'percent' | 'bps';
  emptyTitle?: string;
  loadingLabel?: string;
}) {
  const fmt = (n: number) => `${formatPrice(n, decimals)}${unit}`;
  return (
    <Widget title={title} state={state} onRetry={onRetry} loading={<Skeleton variant="block" height={height + 40} label={loadingLabel} />} emptyTitle={emptyTitle}>
      {(ranges) => (
        <Tabs
          key={title}
          aria-label={`${title}: range`}
          size="sm"
          variant="segmented"
          defaultValue={defaultRange ?? ranges[ranges.length - 1].key}
          items={ranges.map((r) => {
            const values = r.points.map((p) => p.value);
            const first = values[0];
            const last = values[values.length - 1];
            return {
              value: r.key,
              label: r.label,
              content: (
                <div className={styles.chartBody}>
                  <dl className={styles.rangeStats}>
                    <div><dt>Low</dt><dd>{fmt(Math.min(...values))}</dd></div>
                    <div><dt>High</dt><dd>{fmt(Math.max(...values))}</dd></div>
                    <div>
                      <dt>Chg {r.label}{change === 'bps' && ', bps'}</dt>
                      <dd>{change === 'bps' ? <Delta value={(last - first) * 100} format="number" decimals={0} /> : <Delta value={((last - first) / first) * 100} />}</dd>
                    </div>
                  </dl>
                  <LineChart points={r.points} label={title} height={height} valueAxis="right" formatValue={fmt} />
                </div>
              ),
            };
          })}
        />
      )}
    </Widget>
  );
}

// --- A row of Stats that picks what the chart shows -----------------------------------------------------

export type PickerItem = { id: string; label: string; value: string; change: { value: string; direction: 'up' | 'down' | 'flat' } };

export function PickerRow({ label, state, count, selected, onSelect, span = 2 }: {
  /** Names the group for screen readers, e.g. "Index shown in the chart". */
  label: string;
  state: Loadable<PickerItem[]>;
  /** Tiles to hold while loading. */
  count: number;
  selected: string;
  onSelect: (id: string) => void;
  span?: 2 | 3 | 4;
}) {
  const items = state.status === 'ready' ? state.data : Array.from({ length: count }, (_, i) => ({ id: String(i) }) as PickerItem);
  return (
    <WidgetGrid role="group" aria-label={label}>
      {items.map((item) => (
        <WidgetGrid.Item key={item.id} span={span}>
          {state.status === 'ready' ? (
            <Stat label={item.label} value={item.value} change={item.change} layout="inline" selected={item.id === selected} onSelect={() => onSelect(item.id)} />
          ) : (
            <div className={styles.pickerPlaceholder}>
              {state.status === 'loading' ? <Skeleton lines={2} label="Loading" /> : <span className={styles.subtle}>–</span>}
            </div>
          )}
        </WidgetGrid.Item>
      ))}
    </WidgetGrid>
  );
}

// --- Label / value list --------------------------------------------------------------------------------

export function Facts({ rows, label }: { rows: { term: string; value: ReactNode }[]; label: string }) {
  return (
    <dl className={styles.facts} aria-label={label}>
      {rows.map((r) => (
        <div key={r.term} className={styles.fact}>
          <dt>{r.term}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// --- Symbol cell: logo, tag and name ------------------------------------------------------------------

export type Logo = Pick<SymbolLogoProps, 'src' | 'flags' | 'icon' | 'text'>;

export function SymbolCell({ symbol, name, logo, category, large = false }: { symbol: string; name?: string; logo?: Logo; category?: 1 | 2 | 3 | 4 | 5; large?: boolean }) {
  return (
    <span className={styles.symbolCell}>
      <SymbolLogo symbol={symbol} {...logo} size={large ? 'lg' : 'md'} />
      <Tag category={category} size="sm">{symbol}</Tag>
      {name && <span className={styles.symbolName}>{name}</span>}
    </span>
  );
}
