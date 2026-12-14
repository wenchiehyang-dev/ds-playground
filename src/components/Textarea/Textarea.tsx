import { useId, type ReactNode, type TextareaHTMLAttributes } from 'react';
import styles from './Textarea.module.css';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** Visible label above the box. Always required: with `hideLabel` it stays for screen readers. */
  label: string;
  /** Helper text under the box. */
  helperText?: string;
  /** Error text under the box (in `--color-text-danger`); also marks the box invalid. */
  error?: string;
  /** Keep the label for screen readers only, e.g. a chat composer. */
  hideLabel?: boolean;
  /** Optional controls inside the box, bottom right: e.g. an attach button and a send button (`size="sm"`). */
  footer?: ReactNode;
};

/**
 * Multi-line text input. Same border, radius and focus ring as `TextField`; `rows` sets the starting height (default 2)
 * and it doesn't resize. `footer` puts buttons inside the box, so a chat composer is one component.
 * Also accepts every standard `<textarea>` attribute: `placeholder`, `value`, `onChange`, `onKeyDown`, `rows`, etc.
 */
export function Textarea({ label, helperText, error, hideLabel = false, footer, id, rows = 2, className, ...rest }: TextareaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? helperText;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={hideLabel ? styles.visuallyHidden : styles.label}>{label}</label>
      <div className={[styles.box, error ? styles.invalid : ''].join(' ')}>
        <textarea
          id={inputId}
          rows={rows}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
      {message && (
        <p id={messageId} className={error ? styles.error : styles.helper}>{message}</p>
      )}
    </div>
  );
}
