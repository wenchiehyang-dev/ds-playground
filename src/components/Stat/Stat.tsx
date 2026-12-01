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
  /** Optional slot under the change, e.g. a sparkline. */
  chart?: ReactNode;
};

const ARROW = { up: '▲', down: '▼', flat: '–' } as const;

/**
 * A single headline number: label, value (+ unit), an optional change line and an optional chart slot.
 * Values use tabular figures; up/down color appears only on the change, with ▲/▼ so it never relies on color alone.
 */
export function Stat({ label, value, unit, change, size = 'md', chart }: StatProps) {
  return (
    <div className={[styles.stat, styles[size]].join(' ')}>
      <div className={styles.label}>{label}</div>
      <p className={styles.valueRow}>
        <span className={styles.value}>{value}</span>
        {unit && <span className={styles.unit}>{unit}</span>}
      </p>
      {change && (
        <p className={[styles.change, styles[change.direction]].join(' ')}>
          <span aria-hidden="true">{ARROW[change.direction]}</span>
          <span className={styles.visuallyHidden}>
            {change.direction === 'up' ? 'Up ' : change.direction === 'down' ? 'Down ' : 'Unchanged '}
          </span>
          {change.value}
        </p>
      )}
      {chart && <div className={styles.chart}>{chart}</div>}
    </div>
  );
}
