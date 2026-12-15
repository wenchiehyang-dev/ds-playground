import type { ReactNode } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './TopNav.module.css';

export type TopNavLink = {
  /** Unique id, passed to `onChange`. */
  value: string;
  label: string;
};

export type TopNavProps = {
  /** Optional product name, top-left. Leave it out when the logo sits in the `SideNav` header (nav beside the top bar). */
  productName?: string;
  /** Optional product mark: a lucide icon shown in a circle before the name. */
  productIcon?: IconComponent;
  /** Optional search field on the right, before `actions`: a `TextField variant="search"` with `hideLabel` and `icon={Search}`. */
  search?: ReactNode;
  /** Top-level sections of the product, as tabs the full height of the bar. The active one is in `--color-border-focus` with a 2px underline. */
  links?: TopNavLink[];
  /** The active link's `value`. */
  value?: string;
  onChange?: (value: string) => void;
  /** Right side: ghost icon buttons (e.g. notifications) and an `Avatar`. */
  actions?: ReactNode;
  /** Names the link list for screen readers. Default "Product". */
  'aria-label'?: string;
};

/**
 * The product's top bar, for `AppShell`'s `topBar`: optional product name (and mark), top-level section links as
 * tabs, then search and actions on the right. One row, 56px high in every density, never scrolls.
 * Links are page links, not an ARIA tablist: buttons with `aria-current="page"` on the active one. Subtle text;
 * the active one in `--color-border-focus` with a 2px underline at the bar's bottom edge.
 */
export function TopNav({
  productName,
  productIcon: Icon,
  search,
  links,
  value,
  onChange,
  actions,
  'aria-label': ariaLabel = 'Product',
}: TopNavProps) {
  return (
    <header className={styles.bar}>
      {productName && (
        <span className={styles.product}>
          {Icon && (
            <span className={styles.mark}>
              <Icon {...iconProps} />
            </span>
          )}
          {productName}
        </span>
      )}
      {links && links.length > 0 && (
        <nav aria-label={ariaLabel}>
          <ul className={styles.links}>
            {links.map((link) => {
              const active = link.value === value;
              return (
                <li key={link.value}>
                  <button
                    type="button"
                    className={[styles.link, active ? styles.active : ''].join(' ')}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onChange?.(link.value)}
                  >
                    {link.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      {(search || actions) && (
        <div className={styles.end}>
          {search && <div className={styles.search}>{search}</div>}
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
    </header>
  );
}
