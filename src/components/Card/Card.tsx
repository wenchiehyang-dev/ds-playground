import type { HTMLAttributes, ReactNode } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './Card.module.css';

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  /**
   * Heading at the top of the card. Can hold a small `Badge` after the text (e.g. "Beta"): the title lays its parts
   * out in a row with a gap.
   */
  title?: ReactNode;
  /** A lucide icon before the title, e.g. `Sparkles` to mark AI-written content. Decorative (the title names the card). */
  icon?: IconComponent;
  /** Optional row under the content, e.g. actions. */
  footer?: ReactNode;
  /** Optional slot top-right, next to the title: small buttons, a segmented filter, a menu. */
  actions?: ReactNode;
  /** Drop the max width and fill the container. For dashboards and data-dense layouts (charts, tables). */
  fullWidth?: boolean;
  /**
   * outline = 1px `--color-border-default` border (default): widgets on one surface, e.g. in `AppShell frame="flat"`.
   * raised = `--shadow-raised`, no border: for cards on `--color-surface-page`.
   * flat = no surface, border or padding: a titled section in an `AppShell frame="flat"`, grouped by white space.
   */
  elevation?: 'outline' | 'raised' | 'flat';
  /** compact = dense layouts like dashboards: less padding, 14px semibold title. */
  density?: 'default' | 'compact';
};

/**
 * Groups related content on a surface. Optional `title` (with an `icon` before it), `actions` (top-right, e.g. a
 * "More actions" icon button) and `footer`.
 * Corners use `--radius-card` (Brand A soft 12px, Brand B sharp 4px); the outline is `--color-border-default`
 * (a 12% white line in dark). Padding and the title-to-content gap are both `--space-24`.
 * Grows to fill its container up to `--size-card-max-width`; pass `fullWidth` to drop that limit.
 * Use `density="compact"` in dashboards and other dense screens, and `elevation="raised"` for cards on `--color-surface-page`.
 * When the card is taller than its content (e.g. stretched in a grid), the footer stays at the bottom.
 */
export function Card({
  title,
  icon: Icon,
  footer,
  actions,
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
        elevation === 'flat' ? styles.flat : '',
        density === 'compact' ? styles.compact : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {(title || actions) && (
        <div className={styles.header}>
          {title && (
            <h3 className={styles.title}>
              {Icon && <Icon {...iconProps} className={styles.icon} />}
              {title}
            </h3>
          )}
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
