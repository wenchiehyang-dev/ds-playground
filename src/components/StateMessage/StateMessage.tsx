import type { ReactNode } from 'react';
import styles from './StateMessage.module.css';

export type StateMessageProps = {
  /** empty = nothing to show yet (subtle). error = something failed (`--color-text-danger` title, announced right away). */
  tone: 'empty' | 'error';
  /** One short line, e.g. "Couldn't load rates". */
  title: string;
  /** Optional second line: what happened or what to do next. */
  description?: string;
  /** Optional action under the text, e.g. `<Button variant="secondary" size="sm">Retry</Button>`. */
  action?: ReactNode;
};

/**
 * Empty or error state for a widget or section, centered in the space the content would take.
 * Text only, no illustration. Errors use `role="alert"`; empty states use `role="status"`.
 * Put it inside the Card (keep the Card's title), so the user still sees which widget it belongs to.
 */
export function StateMessage({ tone, title, description, action }: StateMessageProps) {
  return (
    <div className={[styles.root, styles[tone]].join(' ')} role={tone === 'error' ? 'alert' : 'status'}>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
