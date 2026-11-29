import { useId, type InputHTMLAttributes } from 'react';
import styles from './TextField.module.css';

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Visible label above the field. Required: never use placeholder instead of a label. */
  label: string;
  /** Shown under the field. Hidden while there is an error. */
  helperText?: string;
  /** Error message. Turns the field red and is announced to screen readers. */
  error?: string;
};

/**
 * Single-line text input with a visible label. Always pass `label`; use `error` for validation messages.
 * Grows to fill its container up to `--size-field-max-width`.
 * Also accepts every standard `<input>` attribute: `type`, `placeholder`, `value`, `defaultValue`, `disabled`, `required`, `onChange`, etc.
 */
export function TextField({ label, helperText, error, id, className, ...rest }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? helperText;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={styles.label}>{label}</label>
      <input
        id={inputId}
        className={[styles.input, error ? styles.invalid : ''].join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        {...rest}
      />
      {message && (
        <p id={messageId} className={error ? styles.error : styles.helper}>{message}</p>
      )}
    </div>
  );
}
