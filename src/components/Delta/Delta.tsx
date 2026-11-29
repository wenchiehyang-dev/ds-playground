import type { HTMLAttributes } from 'react';
import styles from './Delta.module.css';

export type DeltaProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The change. Positive = up, negative = down, 0 = unchanged. For percent, pass percentage points (0.42 = 0.42%). */
  value: number;
  /** percent adds a % sign; number shows the raw change (e.g. an FX rate change). */
  format?: 'percent' | 'number';
  /** Decimal places. Defaults to 2 for percent and 4 for number. */
  decimals?: number;
};

/**
 * Signed change with direction: up is green with ▲ and +, down is red with ▼ and −, zero is subtle.
 * The sign and arrow carry the meaning too, so it never relies on color alone.
 * Uses tabular figures so values line up in tables and lists.
 */
export function Delta({ value, format = 'percent', decimals, className, ...rest }: DeltaProps) {
  const places = decimals ?? (format === 'percent' ? 2 : 4);
  const rounded = Number(Math.abs(value).toFixed(places));
  const direction = rounded === 0 ? 'flat' : value > 0 ? 'up' : 'down';
  const sign = direction === 'up' ? '+' : direction === 'down' ? '−' : '';
  const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '–';
  const text = `${sign}${rounded.toFixed(places)}${format === 'percent' ? '%' : ''}`;

  return (
    <span className={[styles.delta, styles[direction], className].filter(Boolean).join(' ')} {...rest}>
      <span className={styles.arrow} aria-hidden="true">{arrow}</span>
      {text}
    </span>
  );
}
