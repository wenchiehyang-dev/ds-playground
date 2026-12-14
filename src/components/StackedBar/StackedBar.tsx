import styles from './StackedBar.module.css';

export type StackedBarSegment = {
  value: number;
  /** muted = `--color-dataviz-muted` (the base or reference part). primary = `--color-dataviz-primary` (the part that matters). */
  tone: 'muted' | 'primary';
};

export type StackedBarProps = {
  /** Parts, left to right. Their sum is drawn against `max`. */
  segments: StackedBarSegment[];
  /** The value of a full bar. Use one `max` for every bar in a list so their lengths compare. */
  max: number;
  /** Screen-reader text for the whole bar, e.g. "France 10Y: Bund 3.12% plus spread 1.28%". */
  label: string;
};

/**
 * A thin horizontal bar of stacked parts on a `--color-dataviz-grid` track, e.g. a bond yield split into the
 * Bund yield (muted) and the spread over it (primary). Put the numbers next to it in text; name the parts in a
 * legend under the list. Fills its container's width.
 */
export function StackedBar({ segments, max, label }: StackedBarProps) {
  return (
    <span className={styles.track} role="img" aria-label={label}>
      {segments.map((segment, i) => (
        <span
          key={i}
          className={[styles.segment, styles[segment.tone]].join(' ')}
          style={{ width: `${Math.max(0, Math.min(100, (segment.value / (max || 1)) * 100))}%` }}
        />
      ))}
    </span>
  );
}
