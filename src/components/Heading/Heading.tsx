import type { HTMLAttributes } from 'react';
import styles from './Heading.module.css';

export type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** 1 = page title (24px, one per screen). 2 = section title (20px). Widget titles come from Card's `title`. */
  level?: 1 | 2;
};

/**
 * Page and section titles. Use one `level={1}` per screen; Card `title` covers widget titles,
 * so most screens need at most these two levels plus labels and values.
 */
export function Heading({ level = 1, className, ...rest }: HeadingProps) {
  const Tag = level === 1 ? 'h1' : 'h2';
  return <Tag className={[styles.heading, styles[`level${level}`], className].filter(Boolean).join(' ')} {...rest} />;
}
