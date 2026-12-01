import type { HTMLAttributes } from 'react';
import styles from './Heading.module.css';

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** 1 = page title (32px, one per screen). 2 = section title (24px). Widget titles come from Card's `title`. */
  level?: 1 | 2;
  /** Visual size, independent of the level. Defaults to lg for level 1, md for level 2. sm (20px) fits a slim app top bar. */
  size?: 'lg' | 'md' | 'sm';
};

/**
 * Page and section titles. Use one `level={1}` per screen; Card `title` covers widget titles,
 * so most screens need at most these two levels plus labels and values. `size` changes only the look
 * (e.g. a 20px page title in a slim app bar), never the heading level.
 */
export function Heading({ level = 1, size, className, ...rest }: HeadingProps) {
  const Tag = level === 1 ? 'h1' : 'h2';
  const visual = size ?? (level === 1 ? 'lg' : 'md');
  return <Tag className={[styles.heading, styles[visual], className].filter(Boolean).join(' ')} {...rest} />;
}
