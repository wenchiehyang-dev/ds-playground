import { useState, type ReactNode } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '../Button/Button';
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
  /** Show a button at the top that collapses the nav to icons only and expands it again. */
  collapsible?: boolean;
  /** Icons only. Labels stay available to screen readers and as a tooltip. Controlled: use with `onCollapsedChange`. */
  collapsed?: boolean;
  /** Collapsed on first render (uncontrolled). Default false. */
  defaultCollapsed?: boolean;
  /** Called with the new state when the user presses the collapse button. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Name of the navigation landmark. Defaults to "Main". */
  'aria-label'?: string;
};

/**
 * App navigation down the left edge; put it in `AppShell`'s `nav`. A raised card, the same surface as `SidePanel`.
 * Items are `--size-nav-item` (32px) high and the nav is `--size-nav-width` (224px) wide in every density;
 * items are subtle until active, the active one sits on `--color-surface-raised` with `aria-current="page"`.
 * Optional `header`/`footer` slots (hidden when collapsed) and `collapsible`: a button at the top switches
 * to icons only and back, and keeps focus.
 */
export function SideNav({
  items,
  value,
  onChange,
  header,
  footer,
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  'aria-label': ariaLabel = 'Main',
}: SideNavProps) {
  const [collapsedState, setCollapsedState] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? collapsedState;

  function toggle() {
    if (collapsedProp === undefined) setCollapsedState(!collapsed);
    onCollapsedChange?.(!collapsed);
  }

  return (
    <nav className={[styles.nav, collapsed ? styles.collapsed : ''].join(' ')} aria-label={ariaLabel}>
      {(header || collapsible) && (
        <div className={styles.top}>
          {header && !collapsed && <div className={styles.header}>{header}</div>}
          {collapsible && (
            // One button for both states, so it keeps focus when the nav changes.
            <Button
              className={styles.toggle}
              variant="secondary"
              size="sm"
              icon={collapsed ? PanelLeftOpen : PanelLeftClose}
              iconOnly
              aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
              aria-expanded={!collapsed}
              onClick={toggle}
            />
          )}
        </div>
      )}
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
      {footer && !collapsed && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
}
