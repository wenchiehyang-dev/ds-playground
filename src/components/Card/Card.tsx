import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Card.module.css';

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  /** Heading at the top of the card. */
  title?: ReactNode;
  /** Optional row under the content, e.g. actions. */
  footer?: ReactNode;
};

/**
 * Groups related content on a surface. Optional `title` and `footer` (for actions).
 * Grows to fill its container up to `--size-card-max-width`.
 */
export function Card({ title, footer, children, className, ...rest }: CardProps) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} {...rest}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
