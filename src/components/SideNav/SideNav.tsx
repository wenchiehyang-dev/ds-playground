import type { ReactNode } from 'react';
import { iconProps, type IconComponent } from '../icons';
import styles from './SideNav.module.css';

export type SideNavItem = {
  /** Unique id, passed to `onChange`. */
  value: string;
  label: string;
  /** lucide-react icon component, e.g. `LayoutDashboard`. Rendered at 16px, stroke 1.75. */
  icon: IconComponent;
  /** Optional count or short tag shown at the end, e.g. 3. */
  badge?: string | number;
};

export type SideNavProps = {
  items: SideNavItem[];
  /** The active item's value. It gets aria-current="page". */
  value: string;
  onChange: (value: string) => void;
  /** Slot above the items, e.g. product name. */
  header?: ReactNode;
  /** Slot pinned to the bottom, e.g. data source or account. */
  footer?: ReactNode;
  /** Icons only. Labels stay available to screen readers and as a tooltip. */
  collapsed?: boolean;
  /** Name of the navigation landmark. Defaults to "Main". */
  'aria-label'?: string;
};

/**
 * App navigation down the left edge. Items are 32px high, 13px text, subtle until active;
 * the active item sits on `--color-surface-raised` with default text and `aria-current="page"`.
 * Optional `header`/`footer` slots and a `collapsed` (icons-only) mode.
 */
export function SideNav({ items, value, onChange, header, footer, collapsed = false, 'aria-label': ariaLabel = 'Main' }: SideNavProps) {
  return (
    <nav className={[styles.nav, collapsed ? styles.collapsed : ''].join(' ')} aria-label={ariaLabel}>
      {header && <div className={styles.header}>{header}</div>}
      <ul className={styles.list}>
        {items.map(({ value: itemValue, label, icon: Icon, badge }) => {
          const active = itemValue === value;
          return (
            <li key={itemValue}>
              <button
                type="button"
                className={[styles.item, active ? styles.active : ''].join(' ')}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? label : undefined}
                onClick={() => onChange(itemValue)}
              >
                <Icon {...iconProps} className={styles.icon} />
                <span className={collapsed ? styles.visuallyHidden : styles.label}>{label}</span>
                {badge !== undefined && !collapsed && <span className={styles.badge}>{badge}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {footer && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
}
