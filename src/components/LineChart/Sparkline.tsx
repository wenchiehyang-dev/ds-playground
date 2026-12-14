import { useId } from 'react';
import styles from './LineChart.module.css';
import type { ChartPoint } from './LineChart';

export type SparklineProps = {
  /** The series, oldest first. Needs at least 2 points; renders nothing otherwise. */
  points: ChartPoint[];
  /** Screen-reader name, e.g. "EUR/SEK, last 30 days". */
  label: string;
  /** Height in px. The width fills the container. */
  height?: number;
  /**
   * primary = `--color-dataviz-primary`, for a sparkline that is the main trend on its own (a KPI tile).
   * muted = `--color-dataviz-muted`, for many sparklines side by side that don't carry a direction.
   * change = `--color-change-up` or `--color-change-down` by the sign of the period's change (last vs first point),
   * so the line matches the `Delta` for the same period next to it, e.g. a 30D trend column next to a 30D change.
   */
  tone?: 'primary' | 'muted' | 'change';
  /** A dotted `--color-dataviz-grid` line at the first value, so you can see where the period started. */
  baseline?: boolean;
  /** A gradient fill under the line (24% to 0%), in the line's color. For a single sparkline in a card, not a table column. */
  area?: boolean;
  /** A dot on the last point, in the line's color. */
  endDot?: boolean;
};

const VIEW_W = 100;

/**
 * Tiny trend line with no axes, gridlines or labels: one line that fills its container's width.
 * `--color-dataviz-primary` by default; `tone="change"` colors it up/down by the period's change (the one exception
 * to "up/down color only on change values": the line shows that change). Optional `baseline` (dotted line at the
 * start value), `area` and `endDot`.
 * Put the value and change next to it in text (e.g. with `Delta`), or pass it to `Stat`'s `chart` slot.
 */
export function Sparkline({ points, label, height = 32, tone = 'primary', baseline = false, area = false, endDot = false }: SparklineProps) {
  const gradientId = useId();
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const inset = endDot ? 3 : 2; // keeps the 1.5 stroke (and the dot) inside the box at the extremes
  const y = (v: number) => inset + ((max - v) / (max - min || 1)) * (height - inset * 2);
  const x = (i: number) => (i / (values.length - 1)) * VIEW_W;
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join('');
  const first = points[0];
  const last = points[points.length - 1];
  const toneClass =
    tone === 'muted' ? styles.sparkMuted
    : tone === 'change' ? (last.value > first.value ? styles.sparkUp : last.value < first.value ? styles.sparkDown : styles.sparkMuted)
    : styles.sparkPrimary;
  const lastY = y(last.value).toFixed(2);

  return (
    <svg
      className={[styles.svg, toneClass].join(' ')}
      width="100%"
      height={height}
      viewBox={`0 0 ${VIEW_W} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`${label}: from ${first.value} on ${first.date} to ${last.value} on ${last.date}`}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.sparkStop} stopOpacity={0.24} />
              <stop offset="100%" className={styles.sparkStop} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${d}L${VIEW_W},${height}L0,${height}Z`} fill={`url(#${gradientId})`} />
        </>
      )}
      {baseline && (
        <line
          className={styles.sparkBaseline}
          x1={0}
          x2={VIEW_W}
          y1={y(first.value)}
          y2={y(first.value)}
          strokeWidth={1}
          strokeDasharray="1 2"
          vectorEffect="non-scaling-stroke"
        />
      )}
      <path d={d} className={styles.sparkLine} fill="none" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {endDot && (
        // A zero-length line with a round cap: stays a circle although the chart stretches (preserveAspectRatio="none").
        <path
          d={`M${VIEW_W},${lastY}L${VIEW_W},${lastY}`}
          className={styles.sparkLine}
          strokeWidth={5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
