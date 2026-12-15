import type { HTMLAttributes } from 'react';
import styles from './Delta.module.css';

export type DeltaProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The change. Positive = up, negative = down, 0 = unchanged. For percent, pass percentage points (0.42 = 0.42%). */
  value: number;
  /** percent adds a % sign; number shows the raw change (e.g. an FX rate change). */
  format?: 'percent' | 'number';
  /** Decimal places. Defaults to 2 for percent and 4 for number. */
  decimals?: number;
  /** Adds the percent change in brackets after the value: ▼ 0.0018 (−0.16%). The arrow then carries the direction, so the value drops its sign. */
  percentChange?: number;
};

/**
 * Signed change with direction: up is `--color-change-up` with ▲ and +, down is `--color-change-down` with ▼ and −, zero is subtle.
 * For price changes only; never color the value itself.
 * Pass `percentChange` for the "▼ 0.0018 (−0.16%)" pattern: one arrow, absolute change, percent in brackets.
 * The sign and arrow carry the meaning too, so it never relies on color alone.
 * Uses tabular figures and thousands separators (2,535.00) so values line up in tables and lists.
 * The arrow is smaller than the figures and centered on them.
 */
const formats = new Map<number, Intl.NumberFormat>();
/** Fixed decimals with thousands separators: 2,535.00. */
function fixed(n: number, decimals: number) {
  if (!formats.has(decimals)) formats.set(decimals, new Intl.NumberFormat('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  return formats.get(decimals)!.format(n);
}

export function Delta({ value, format = 'percent', decimals, percentChange, className, ...rest }: DeltaProps) {
  const places = decimals ?? (format === 'percent' ? 2 : 4);
  const rounded = Number(Math.abs(value).toFixed(places));
  const direction = rounded === 0 ? 'flat' : value > 0 ? 'up' : 'down';
  const sign = direction === 'up' ? '+' : direction === 'down' ? '−' : '';
  const arrow = direction === 'up' ? '▲' : direction === 'down' ? '▼' : '–';
  const signed = (n: number, d: number, suffix: string) => {
    const r = Number(Math.abs(n).toFixed(d));
    const s = r === 0 ? '' : n > 0 ? '+' : '\u2212';
    return `${s}${fixed(r, d)}${suffix}`;
  };
  const text =
    percentChange === undefined
      ? `${sign}${fixed(rounded, places)}${format === 'percent' ? '%' : ''}`
      : `${fixed(rounded, places)}${format === 'percent' ? '%' : ''} (${signed(percentChange, 2, '%')})`;

  return (
    <span className={[styles.delta, styles[direction], className].filter(Boolean).join(' ')} {...rest}>
      <span className={styles.arrow} aria-hidden="true">{arrow}</span>
      {text}
    </span>
  );
}
