import { useId, type InputHTMLAttributes } from 'react';
import styles from './Checkbox.module.css';

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  /** Visible label next to the box. Clicking it toggles the checkbox. */
  label: string;
};

/**
 * On/off choice with a clickable label. For one of several options, use radio buttons (not built yet).
 * Also accepts standard checkbox attributes: `checked`, `defaultChecked`, `disabled`, `name`, `onChange`, etc.
 */
export function Checkbox({ label, id, className, ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      <input id={inputId} type="checkbox" className={styles.input} {...rest} />
      <label htmlFor={inputId} className={styles.label}>{label}</label>
    </div>
  );
}
