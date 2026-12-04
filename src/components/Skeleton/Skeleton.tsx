import styles from './Skeleton.module.css';

export type SkeletonProps = {
  /** text = one bar per line, the last one shorter. block = one box, e.g. where a chart will be. */
  variant?: 'text' | 'block';
  /** Number of text lines. Only for `variant="text"`. */
  lines?: number;
  /** Height of the block in px; match the content it stands in for (e.g. the chart's `height`) so nothing jumps. Only for `variant="block"`. */
  height?: number;
  /** Announced to screen readers while loading. */
  label?: string;
};

/**
 * Loading placeholder: soft `--color-surface-subtle` bars that pulse (static with reduced motion).
 * Stand in for content with the same shape, so the layout doesn't jump when it loads.
 * Announces `label` ("Loading") once to screen readers; the bars themselves are hidden from them.
 */
export function Skeleton({ variant = 'text', lines = 1, height = 96, label = 'Loading' }: SkeletonProps) {
  return (
    <div className={styles.root} role="status">
      <span className={styles.visuallyHidden}>{label}</span>
      {variant === 'block' ? (
        <span className={[styles.bar, styles.block].join(' ')} style={{ height }} aria-hidden="true" />
      ) : (
        Array.from({ length: Math.max(lines, 1) }, (_, i) => (
          <span key={i} className={[styles.bar, styles.line].join(' ')} aria-hidden="true" />
        ))
      )}
    </div>
  );
}
