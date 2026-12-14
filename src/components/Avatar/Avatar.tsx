import { useState, type HTMLAttributes } from 'react';
import styles from './Avatar.module.css';

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** One or two letters shown in the circle, e.g. "WY". Also the fallback while `src` is missing or fails to load. */
  initials: string;
  /** The person's name: the avatar's accessible name. */
  name: string;
  /** Optional photo URL, cropped to the circle. If it fails to load, the initials show instead. */
  src?: string;
};

/**
 * A person, as a photo (`src`) or initials in a 24px circle on `--color-surface-accent`. Label XS, medium weight.
 * Not a button: to open an account menu, wrap it in one.
 */
export function Avatar({ initials, name, src, className, ...rest }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const showPhoto = src !== undefined && failed !== src;
  return (
    <span role="img" aria-label={name} title={name} className={[styles.avatar, className].filter(Boolean).join(' ')} {...rest}>
      {showPhoto ? (
        <img className={styles.photo} src={src} alt="" onError={() => setFailed(src)} />
      ) : (
        <span aria-hidden="true">{initials.slice(0, 2).toUpperCase()}</span>
      )}
    </span>
  );
}
