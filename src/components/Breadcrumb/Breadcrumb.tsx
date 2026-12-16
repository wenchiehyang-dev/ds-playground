import type { HTMLAttributes, MouseEvent } from 'react';
import { ChevronRight } from 'lucide-react';
import { iconProps } from '../icons';
import styles from './Breadcrumb.module.css';

export type BreadcrumbItem = {
  /** Short page name, e.g. "Markets". */
  label: string;
  /** The page's id, passed to `onNavigate`. */
  value: string;
  /** Optional URL, so the link also works with a middle click or "open in new tab". */
  href?: string;
};

export type BreadcrumbProps = Omit<HTMLAttributes<HTMLElement>, 'onChange'> & {
  /**
   * The path from the top page down, in order. With `endsAtCurrent` (default) the last item is the current page:
   * plain text with `aria-current="page"`, and every item before it is a link.
   */
  items: BreadcrumbItem[];
  /**
   * true (default): the last item is the current page. false: every item is a parent page (a link), ending in a
   * chevron, for a page whose title sits right under the breadcrumb, so its name isn't shown twice.
   */
  endsAtCurrent?: boolean;
  /** Called with an item's `value` when its link is clicked (the default navigation is prevented). */
  onNavigate?: (value: string) => void;
};

/**
 * Where a page sits under a parent page, e.g. Markets › Euro FX rates. Put it in `AppShell.Header`'s `breadcrumb`,
 * above the page title, with `endsAtCurrent={false}` and only the parents (Markets ›): the title already names the
 * page. Leave it out on a top-level page. Label S: parent links in `--color-text-subtle`, the current
 * page in `--color-text-default`, a chevron between them. A `nav` named "Breadcrumb" with an ordered list.
 */
export function Breadcrumb({ items, endsAtCurrent = true, onNavigate, className, 'aria-label': ariaLabel = 'Breadcrumb', ...rest }: BreadcrumbProps) {
  const follow = (value: string) => (event: MouseEvent<HTMLElement>) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(value);
  };
  return (
    <nav aria-label={ariaLabel} className={[styles.breadcrumb, className].filter(Boolean).join(' ')} {...rest}>
      <ol className={styles.list}>
        {items.map((item, i) => {
          const current = endsAtCurrent && i === items.length - 1;
          const trailing = !endsAtCurrent && i === items.length - 1;
          return (
            <li key={item.value} className={styles.item}>
              {i > 0 && <ChevronRight {...iconProps} className={styles.separator} />}
              {current ? (
                <span className={styles.current} aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <a className={styles.link} href={item.href} onClick={follow(item.value)}>
                  {item.label}
                </a>
              ) : (
                <button type="button" className={styles.link} onClick={follow(item.value)}>
                  {item.label}
                </button>
              )}
              {trailing && <ChevronRight {...iconProps} className={styles.separator} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
