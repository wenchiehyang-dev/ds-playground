import type { HTMLAttributes } from 'react';
import styles from './Heading.module.css';

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** 1 = page title (32px, one per screen). 2 = section title (24px). Widget titles come from Card's `title`. */
  level?: 1 | 2;
  /**
   * Visual size, independent of the level: one Display style each (Archivo 80%, 600).
   * xl = Display XL 40px (dashboard hero), lg = Display L 32px, md = Display M 24px,
   * sm = Display S 20px (slim app top bar), xs = Display XS 16px. Defaults to lg for level 1, md for level 2.
   */
  size?: 'xl' | 'lg' | 'md' | 'sm' | 'xs';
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
