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
   * muted = `--color-dataviz-muted`, for many sparklines side by side (a table column), so they don't
   * compete with the screen's one primary series.
   */
  tone?: 'primary' | 'muted';
};

const VIEW_W = 100;

/**
 * Tiny trend line with no axes, gridlines or labels: one line that fills its container's width.
 * `--color-dataviz-primary` by default; use `tone="muted"` when several sparklines sit together (e.g. a table column).
 * Put the value and change next to it in text (e.g. with `Delta`), or pass it to `Stat`'s `chart` slot.
 */
export function Sparkline({ points, label, height = 32, tone = 'primary' }: SparklineProps) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const inset = 2; // keeps the 1.5 stroke inside the box at the extremes
  const y = (v: number) => inset + ((max - v) / (max - min || 1)) * (height - inset * 2);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * VIEW_W).toFixed(2)},${y(v).toFixed(2)}`).join('');
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <svg
      className={styles.svg}
      width="100%"
      height={height}
      viewBox={`0 0 ${VIEW_W} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`${label}: from ${first.value} on ${first.date} to ${last.value} on ${last.date}`}
    >
      <path d={d} className={tone === 'muted' ? styles.lineMuted : styles.line} fill="none" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
