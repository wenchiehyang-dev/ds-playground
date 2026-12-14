import { useId, type InputHTMLAttributes } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './TextField.module.css';

export type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Visible label above the field. Required: never use placeholder instead of a label. */
  label: string;
  /** Shown under the field. Hidden while there is an error. */
  helperText?: string;
  /** Error message. Turns the field red and is announced to screen readers. */
  error?: string;
  /** Hide the label visually (it stays for screen readers). Only where the purpose is obvious, e.g. a search box with a search icon. */
  hideLabel?: boolean;
  /** Leading lucide-react icon inside the field, e.g. `icon={Search}`. */
  icon?: IconComponent;
  /**
   * default = bordered box. search = a compact pill on `--color-surface-raised` with no border, Label S text:
   * the search box in a `TopNav`. Use it with `hideLabel` and `icon={Search}`.
   */
  variant?: 'default' | 'search';
  /** Keyboard hint shown at the end of the field, e.g. "⌘K". Display only: wire the key up in the screen. */
  shortcut?: string;
};

/**
 * Single-line text input with a visible label. Always pass `label`; use `error` for validation messages.
 * Grows to fill its container up to `--size-field-max-width`.
 * `icon` adds a leading icon; `hideLabel` keeps the label for screen readers only (e.g. a search box).
 * Also accepts every standard `<input>` attribute: `type`, `placeholder`, `value`, `defaultValue`, `disabled`, `required`, `onChange`, etc.
 */
export function TextField({ label, helperText, error, hideLabel = false, icon: Icon, variant = 'default', shortcut, id, className, ...rest }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? helperText;

  return (
    <div className={[styles.field, variant === 'search' ? styles.search : '', className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={hideLabel ? styles.visuallyHidden : styles.label}>{label}</label>
      <div className={styles.control}>
        {Icon && <Icon {...iconProps} className={styles.icon} />}
        <input
          id={inputId}
          className={[styles.input, error ? styles.invalid : '', Icon ? styles.withIcon : '', shortcut ? styles.withShortcut : ''].join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...rest}
        />
        {shortcut && <kbd className={styles.shortcut} aria-hidden="true">{shortcut}</kbd>}
      </div>
      {message && (
        <p id={messageId} className={error ? styles.error : styles.helper}>{message}</p>
      )}
    </div>
  );
}
