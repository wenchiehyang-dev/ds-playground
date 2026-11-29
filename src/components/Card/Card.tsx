import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Card.module.css';

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  /** Heading at the top of the card. */
  title?: ReactNode;
  /** Optional row under the content, e.g. actions. */
  footer?: ReactNode;
  /** Drop the max width and fill the container. For dashboards and data-dense layouts (charts, tables). */
  fullWidth?: boolean;
  /** outline = 1px border (default). raised = `--shadow-raised`, no border: for cards on `--color-surface-page`. */
  elevation?: 'outline' | 'raised';
  /** compact = dense layouts like dashboards: less padding, 16px title. */
  density?: 'default' | 'compact';
};

/**
 * Groups related content on a surface. Optional `title` and `footer` (for actions).
 * Grows to fill its container up to `--size-card-max-width`; pass `fullWidth` to drop that limit.
 * Use `density="compact"` in dashboards and other dense screens, and `elevation="raised"` for cards on `--color-surface-page`.
 * When the card is taller than its content (e.g. stretched in a grid), the footer stays at the bottom.
 */
export function Card({
  title,
  footer,
  fullWidth = false,
  elevation = 'outline',
  density = 'default',
  children,
  className,
  ...rest
}: CardProps) {
  return (
    <section
      className={[
        styles.card,
        fullWidth ? styles.fullWidth : '',
        elevation === 'raised' ? styles.raised : '',
        density === 'compact' ? styles.compact : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {title && <h3 className={styles.title}>{title}</h3>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
