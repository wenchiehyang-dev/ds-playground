import type { HTMLAttributes } from 'react';
import styles from './Avatar.module.css';

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** One or two letters shown in the circle, e.g. "WY". */
  initials: string;
  /** The person's name: the avatar's accessible name. */
  name: string;
};

/**
 * A person, as initials in a 24px circle on `--color-surface-accent`. Label XS, medium weight.
 * Not a button: to open an account menu, wrap it in one.
 */
export function Avatar({ initials, name, className, ...rest }: AvatarProps) {
  return (
    <span role="img" aria-label={name} title={name} className={[styles.avatar, className].filter(Boolean).join(' ')} {...rest}>
      <span aria-hidden="true">{initials.slice(0, 2).toUpperCase()}</span>
    </span>
  );
}
