import type { ReactNode } from 'react';
import styles from './Stat.module.css';

export type StatChange = {
  /** Preformatted change, without arrow, e.g. "0.0018 (−0.16%)". */
  value: string;
  /** up = ▲ in --color-change-up, down = ▼ in --color-change-down, flat = – in subtle text. */
  direction: 'up' | 'down' | 'flat';
};

export type StatProps = {
  /** What the number is, e.g. "EUR/USD". */
  label: ReactNode;
  /** The number, preformatted (fixed decimals), e.g. "1.0957". */
  value: string;
  /** Optional unit after the value, smaller and subtle, e.g. "USD". */
  unit?: string;
  /** Optional change line under the value. Color only goes on the change, never on the value. */
  change?: StatChange;
  /** md = 24px value. lg = 40px value with tight letter-spacing, for headline KPIs. */
  size?: 'md' | 'lg';
  /** stacked (default) = the change on its own line under the value. inline = the change right after the value, for a row of pair tiles. */
  layout?: 'stacked' | 'inline';
  /** Optional slot under the change, e.g. a sparkline. */
  chart?: ReactNode;
  /**
   * Makes the stat a toggle button (`aria-pressed`) for picking one of several, e.g. which pair a chart shows.
   * The value is then semibold: a picker row holds the screen's headline numbers.
   * Put the group in an element with `role="group"` and an `aria-label`.
   */
  onSelect?: () => void;
  /** With `onSelect`: this one is picked. Shown raised (`--color-surface-selected` + `--shadow-raised`; see-through in Glow), like the active `SideNav` item. */
  selected?: boolean;
};

const ARROW = { up: '▲', down: '▼', flat: '–' } as const;

/**
 * A single headline number: label, value (+ unit), an optional change line and an optional chart slot.
 * Values use tabular figures; up/down color appears only on the change, with ▲/▼ so it never relies on color alone.
 * With `onSelect` it becomes a toggle button (a row of them picks which series a chart shows); `selected` marks the pick.
 */
export function Stat({ label, value, unit, change, size = 'md', layout = 'stacked', chart, onSelect, selected = false }: StatProps) {
  const changeLine = change && (
    <span className={[styles.change, styles[change.direction]].join(' ')}>
      <span aria-hidden="true">{ARROW[change.direction]}</span>
      <span className={styles.visuallyHidden}>
        {change.direction === 'up' ? 'Up ' : change.direction === 'down' ? 'Down ' : 'Unchanged '}
      </span>
      {change.value}
    </span>
  );
  // Spans only (block via CSS), so the same markup is valid inside the toggle button.
  const content = (
    <>
      <span className={styles.label}>{label}</span>
      <span className={styles.valueRow}>
        <span className={styles.value}>{value}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
        {layout === 'inline' && changeLine}
      </span>
      {layout === 'stacked' && changeLine}
      {chart && <span className={styles.chart}>{chart}</span>}
    </>
  );
  const classes = [styles.stat, styles[size], onSelect ? styles.selectable : '', selected ? styles.selected : ''];
  if (onSelect) {
    return (
      <button type="button" className={classes.join(' ')} aria-pressed={selected} onClick={onSelect}>
        {content}
      </button>
    );
  }
  return <div className={classes.join(' ')}>{content}</div>;
}
