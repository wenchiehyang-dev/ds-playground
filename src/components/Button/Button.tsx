import type { ButtonHTMLAttributes } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './Button.module.css';

type BaseProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * primary = main call-to-action (max one per view). secondary = everything else. danger = destructive actions only.
   * ghost = no fill or border until hover: icon buttons in bars and panel headers (collapse, more, notifications).
   */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  /** Leading icon: a lucide-react icon component, e.g. `icon={Download}`. Rendered at 16px, stroke 1.75. */
  icon?: IconComponent;
};

export type ButtonProps = BaseProps &
  (
    | { /** Show only the icon. Then `aria-label` is required. */ iconOnly?: false }
    | { iconOnly: true; /** Required with `iconOnly`: the button's accessible name. */ 'aria-label': string }
  );

/**
 * Triggers an action. Use **one primary** button per view; everything else is secondary.
 * Danger is only for destructive actions (delete, remove). Ghost is for quiet icon buttons in bars and panel headers.
 * Optional leading `icon`; with `iconOnly` the label is dropped and `aria-label` is required.
 * Also accepts every standard `<button>` attribute: `type` (defaults to "button"), `onClick`, `disabled`, etc.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconOnly = false,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const classes = [styles.button, styles[variant], styles[size], iconOnly ? styles.iconOnly : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={classes} {...rest}>
      {Icon && <Icon {...iconProps} className={styles.icon} />}
      {!iconOnly && children}
    </button>
  );
}
