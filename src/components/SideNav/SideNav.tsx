import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '../Button/Button';
import { iconProps, type IconComponent } from '../icons';
import styles from './SideNav.module.css';

export type SideNavItem = {
  /** Unique id across all items and sections, passed to `onChange`. */
  value: string;
  label: string;
  /** lucide-react icon component, e.g. `LayoutDashboard`. Rendered at 16px, stroke 1.75. */
  icon: IconComponent;
  /** Optional count or short tag shown at the end, e.g. 3 or "99+". */
  badge?: string | number;
  /** neutral (default) = subtle pill. notification = `--color-status-notification` pill, for unread alerts. */
  badgeTone?: 'neutral' | 'notification';
};

export type SideNavSection = {
  /** Section heading, e.g. "Favorites". Names the section's list for screen readers. */
  label: string;
  /** Optional ghost icon button at the end of the heading row, e.g. "+" to add a dashboard (`size="sm"`, `iconOnly`). */
  action?: ReactNode;
  items: SideNavItem[];
  /**
   * Show only the first N items and a "Show all (total)" toggle under them. The active item always stays visible.
   * Leave out to show every item.
   */
  visibleCount?: number;
};

export type SideNavProps = {
  /** Top-level items, at the top. */
  items: SideNavItem[];
  /** Optional groups under the items, each with a heading and a divider above it, e.g. Favorites and Dashboards. */
  sections?: SideNavSection[];
  /** The active item's value (in `items` or any section). It gets aria-current="page". */
  value: string;
  onChange: (value: string) => void;
  /** Slot above the items, e.g. the product logo. Shares the top row with the collapse button. */
  header?: ReactNode;
  /**
   * Icon-sized product mark (e.g. the logo without its wordmark, about 18px, `aria-hidden`). Collapsed, it replaces
   * the expand icon: the mark is the button that opens the nav again. Needs `collapsible`.
   */
  mark?: ReactNode;
  /** Slot pinned to the bottom, full width with a `--color-border-strong` line above, e.g. market status or data source. */
  footer?: ReactNode;
  /** Show a button at the top that collapses the nav to an icon rail (`--size-rail`, 24px) and expands it again. */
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
 * Optional `sections` (heading, optional action, items, optional "Show all"), `header` (top row, e.g. the logo) and
 * `footer` (full width at the bottom). The item lists scroll if the nav is too short; header and footer stay.
 * `collapsible`: a button at the top switches to an icon rail (`--size-rail`) and back, and keeps focus; with `mark`
 * the collapsed rail shows the product mark as its expand button.
 */
export function SideNav({
  items,
  sections = [],
  value,
  onChange,
  header,
  mark,
  footer,
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  'aria-label': ariaLabel = 'Main',
}: SideNavProps) {
  const [collapsedState, setCollapsedState] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? collapsedState;

  // The toggle can change element (icon button <-> mark), so focus moves to the new one after a toggle.
  const topRef = useRef<HTMLDivElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    topRef.current?.querySelector('button')?.focus();
  }, [collapsed]);

  function toggle() {
    refocus.current = true;
    if (collapsedProp === undefined) setCollapsedState(!collapsed);
    onCollapsedChange?.(!collapsed);
  }

  const itemProps = { value, onChange, collapsed };

  return (
    <nav className={[styles.nav, collapsed ? styles.collapsed : ''].join(' ')} aria-label={ariaLabel}>
      <div className={styles.main}>
        {(header || collapsible) && (
          <div ref={topRef} className={styles.top}>
            {header && !collapsed && <div className={styles.header}>{header}</div>}
            {collapsible && collapsed && mark ? (
              <button
                type="button"
                className={styles.mark}
                aria-label="Expand navigation"
                aria-expanded={false}
                title="Expand navigation"
                onClick={toggle}
              >
                {mark}
              </button>
            ) : collapsible && (
              <Button
                className={styles.toggle}
                variant="ghost"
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
        <div className={styles.scroll}>
          <ul className={styles.list}>
            {items.map((item) => (
              <Item key={item.value} item={item} {...itemProps} />
            ))}
          </ul>
          {sections.map((section) => (
            <Section key={section.label} section={section} {...itemProps} />
          ))}
        </div>
      </div>
      {/* Hidden, not unmounted, while collapsed: the footer's own state survives. */}
      {footer && <div className={styles.footer} hidden={collapsed}>{footer}</div>}
    </nav>
  );
}

type ItemContext = { value: string; onChange: (value: string) => void; collapsed: boolean };

function Section({ section, ...context }: { section: SideNavSection } & ItemContext) {
  const headingId = useId();
  const [expanded, setExpanded] = useState(false);
  const { label, action, items, visibleCount } = section;
  const limited = visibleCount !== undefined && items.length > visibleCount && !expanded;
  // The active item always stays visible, even past the limit.
  const shown = limited ? items.filter((item, i) => i < visibleCount || item.value === context.value) : items;

  return (
    <div className={styles.section}>
      {context.collapsed ? (
        <span id={headingId} className={styles.visuallyHidden}>{label}</span>
      ) : (
        <div className={styles.sectionHead}>
          <span id={headingId} className={styles.sectionLabel}>{label}</span>
          {action}
        </div>
      )}
      <ul className={styles.list} aria-labelledby={headingId}>
        {shown.map((item) => (
          <Item key={item.value} item={item} {...context} />
        ))}
        {visibleCount !== undefined && items.length > visibleCount && (
          <li>
            <button
              type="button"
              className={styles.item}
              aria-expanded={expanded}
              title={context.collapsed ? (expanded ? 'Show less' : `Show all (${items.length})`) : undefined}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronUp {...iconProps} className={styles.icon} /> : <ChevronDown {...iconProps} className={styles.icon} />}
              <span className={context.collapsed ? styles.visuallyHidden : styles.label}>
                {expanded ? 'Show less' : `Show all (${items.length})`}
              </span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

function Item({ item, value, onChange, collapsed }: { item: SideNavItem } & ItemContext) {
  const { value: itemValue, label, icon: Icon, badge, badgeTone = 'neutral' } = item;
  const active = itemValue === value;
  return (
    <li>
      <button
        type="button"
        className={[styles.item, active ? styles.active : ''].join(' ')}
        aria-current={active ? 'page' : undefined}
        title={collapsed ? label : undefined}
        onClick={() => onChange(itemValue)}
      >
        <Icon {...iconProps} className={styles.icon} />
        <span className={collapsed ? styles.visuallyHidden : styles.label}>{label}</span>
        {badge !== undefined && !collapsed && (
          <span className={[styles.badge, badgeTone === 'notification' ? styles.notification : ''].join(' ')}>{badge}</span>
        )}
      </button>
    </li>
  );
}
