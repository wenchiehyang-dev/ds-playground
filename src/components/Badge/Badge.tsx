import type { HTMLAttributes } from 'react';
import styles from './Badge.module.css';

export type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  /** neutral = metadata. brand = highlight (e.g. "New"). danger = errors only. */
  variant?: 'neutral' | 'brand' | 'danger';
};

/**
 * Short status or label, 1-2 words. Not clickable.
 */
export function Badge({ variant = 'neutral', className, ...rest }: BadgeProps) {
  return <span className={[styles.badge, styles[variant], className].filter(Boolean).join(' ')} {...rest} />;
}
