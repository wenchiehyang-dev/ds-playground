import { useId, type SelectHTMLAttributes } from 'react';
import styles from './Select.module.css';

export type SelectOption = { value: string; label: string };

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'multiple'> & {
  /** Visible label above the field. Required. */
  label: string;
  /** The choices, in order. */
  options: SelectOption[];
  /** Shown under the field. Hidden while there is an error. */
  helperText?: string;
  /** Error message. Turns the field red and is announced to screen readers. */
  error?: string;
};

/**
 * Pick one option from a list. Built on the native `<select>`, so keyboard and screen readers work as expected.
 * Matches TextField: visible label, `helperText`, `error`, and grows to fill its container up to `--size-field-max-width`.
 * Also accepts standard `<select>` attributes: `value`, `defaultValue`, `onChange`, `disabled`, `name`, etc.
 */
export function Select({ label, options, helperText, error, id, className, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const messageId = `${selectId}-message`;
  const message = error ?? helperText;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={selectId} className={styles.label}>{label}</label>
      <div className={styles.control}>
        <select
          id={selectId}
          className={[styles.select, error ? styles.invalid : ''].join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <span className={styles.chevron} aria-hidden="true" />
      </div>
      {message && (
        <p id={messageId} className={error ? styles.error : styles.helper}>{message}</p>
      )}
    </div>
  );
}
