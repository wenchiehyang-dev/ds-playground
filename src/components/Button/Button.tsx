import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary = main call-to-action (max one per view). secondary = everything else. danger = destructive actions only. */
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md';
};

/**
 * Triggers an action. Use **one primary** button per view; everything else is secondary.
 * Danger is only for destructive actions (delete, remove).
 * Also accepts every standard `<button>` attribute: `type` (defaults to "button"), `onClick`, `disabled`, etc.
 */
export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], className].filter(Boolean).join(' ');
  return <button type={type} className={classes} {...rest} />;
}
