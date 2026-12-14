import type { ReactNode } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './TopNav.module.css';

export type TopNavLink = {
  /** Unique id, passed to `onChange`. */
  value: string;
  label: string;
};

export type TopNavProps = {
  /** Product name, top-left. */
  productName: string;
  /** Optional product mark: a lucide icon shown in a circle before the name. */
  productIcon?: IconComponent;
  /** Optional search field after the name: a `TextField` with `hideLabel` and `icon={Search}`. Gets `--size-nav-width`. */
  search?: ReactNode;
  /** Top-level sections of the product. The active one is underlined in `--color-border-focus`. */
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
 * The product's top bar, for `AppShell`'s `topBar`: product name (and mark), optional search, top-level
 * section links and actions on the right. One row, full width, never scrolls.
 * Links are buttons with `aria-current="page"` on the active one: subtle text, the active one in default text with a
 * `--color-border-focus` underline. Item height is `--size-nav-item` (32px) in every density, like `SideNav`.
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
      <span className={styles.product}>
        {Icon && (
          <span className={styles.mark}>
            <Icon {...iconProps} />
          </span>
        )}
        {productName}
      </span>
      {search && <div className={styles.search}>{search}</div>}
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
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
