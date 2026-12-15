import styles from './RingChart.module.css';

export type RingChartSegment = {
  /** What the part is, e.g. "Stocks". */
  label: string;
  /** Its size. Parts are drawn as shares of the total. */
  value: number;
  /** Optional preformatted value for the list, e.g. "6". Defaults to the value. */
  display?: string;
  /**
   * Categorical color 1–5 (`--color-dataviz-category-N`). Give each kind a fixed number, so its color follows the
   * kind and never its rank (e.g. Stocks always 1). Defaults to the part's position; a 6th part is muted ("Other").
   */
  category?: 1 | 2 | 3 | 4 | 5;
};

export type RingChartProps = {
  /** The parts, largest first. Up to 6: five categorical colors, then one muted part for "Other". */
  segments: RingChartSegment[];
  /** Names the chart for screen readers, e.g. "Watchlist by asset class". */
  label: string;
  /** Optional number in the middle of the ring, e.g. the total ("19"). */
  centerValue?: string;
  /** Optional caption under `centerValue`, e.g. "symbols". */
  centerLabel?: string;
  /** Ring diameter in px. Default 112. */
  size?: number;
};

/** Gap between parts, in degrees. */
const GAP = 2;

/**
 * Parts of a whole as a ring, e.g. a watchlist by asset class. Each part is labeled in a list beside the ring
 * (label, value and share), so the chart needs no legend and never relies on color alone.
 * Colors: the 5 categorical colors (`--color-dataviz-category-1…5`), validated as a set for color vision deficiency;
 * pass `category` per part so a kind keeps its color when the counts change. A small gap separates parts. Pass at
 * most 6 parts; group the rest as "Other" (muted). The list puts each value right after its label.
 */
export function RingChart({ segments, label, centerValue, centerLabel, size = 112 }: RingChartProps) {
  const parts = segments.slice(0, 6);
  const total = parts.reduce((sum, s) => sum + s.value, 0);
  const stroke = Math.round(size * 0.14);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const gap = parts.length > 1 ? (GAP / 360) * circumference : 0;

  // Each arc starts where the parts before it end.
  const lengths = parts.map((s) => (total > 0 ? (s.value / total) * circumference : 0));
  const tone = (i: number) => styles[`tone${parts[i].category ?? (i < 5 ? i + 1 : 6)}`];
  const arcs = lengths.map((length, i) => ({
    i,
    dash: Math.max(0, length - gap),
    offset: lengths.slice(0, i).reduce((sum, l) => sum + l, 0),
  }));

  return (
    <figure className={styles.figure} aria-label={label}>
      <div className={styles.ring} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle className={styles.track} cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
          {arcs.map((a) => (
            <circle
              key={a.i}
              className={[styles.arc, tone(a.i)].join(' ')}
              cx={size / 2}
              cy={size / 2}
              r={r}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${a.dash} ${circumference - a.dash}`}
              strokeDashoffset={-a.offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        </svg>
        {(centerValue || centerLabel) && (
          <div className={styles.center} aria-hidden="true">
            {centerValue && <span className={styles.centerValue}>{centerValue}</span>}
            {centerLabel && <span className={styles.centerLabel}>{centerLabel}</span>}
          </div>
        )}
      </div>
      <ul className={styles.list}>
        {parts.map((s, i) => (
          <li key={s.label} className={styles.item}>
            <span className={[styles.swatch, tone(i)].join(' ')} aria-hidden="true" />
            <span className={styles.itemLabel}>{s.label}</span>
            <span className={styles.itemValue}>{s.display ?? String(s.value)}</span>
            <span className={styles.itemShare}>{total > 0 ? `${Math.round((s.value / total) * 100)}%` : '–'}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
