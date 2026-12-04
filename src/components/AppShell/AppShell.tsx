import type { HTMLAttributes, ReactNode } from 'react';
import { Heading } from '../Heading/Heading';
import styles from './AppShell.module.css';

export type AppShellProps = HTMLAttributes<HTMLDivElement> & {
  /** Optional left navigation, flush with the left edge: a `SideNav`. Doesn't scroll with the page. */
  nav?: ReactNode;
  /** Optional top bar over the main area: an `AppShell.Header`. Stays put while the main area scrolls. */
  header?: ReactNode;
  /** Optional right panel, full height: a `SidePanel`. Scrolls on its own. */
  panel?: ReactNode;
  /** The main area: one or more `WidgetGrid`s. The only part of the page that scrolls. */
  children: ReactNode;
};

/**
 * The outer frame of a screen: optional `nav` (left), `header` (top), main area and optional `panel` (right).
 * It owns the layout so screens don't write it: full stage height (`100cqh`), the page background,
 * one outer padding and one gap (`--space-16`, the same gap as `WidgetGrid`, so widget edges line up with the
 * header and the panel), and the scroll rules: the page never scrolls, the main area scrolls with a visible
 * scrollbar, the panel scrolls on its own.
 * Several `WidgetGrid`s in the main area stack with the same gap; give the last one `fill` to reach the bottom.
 * Density is not a prop: put `data-density="compact"` on the AppShell, like any screen root.
 */
export function AppShell({ nav, header, panel, children, className, ...rest }: AppShellProps) {
  return (
    <div className={[styles.shell, nav ? styles.withNav : '', className].filter(Boolean).join(' ')} {...rest}>
      {nav && <div className={styles.nav}>{nav}</div>}
      <div className={[styles.frame, header ? styles.withHeader : '', panel ? styles.withPanel : ''].filter(Boolean).join(' ')}>
        {header && <div className={styles.header}>{header}</div>}
        <main className={styles.main}>{children}</main>
        {panel && <div className={styles.panel}>{panel}</div>}
      </div>
    </div>
  );
}

export type AppShellHeaderProps = {
  /** Page title: the screen's one `h1`. */
  title: ReactNode;
  /** Optional one line of context after the title, e.g. data source and as-of date. Body XS, subtle. */
  meta?: ReactNode;
  /** Optional controls on the right, e.g. a search field or a small button. */
  actions?: ReactNode;
};

/** Top bar for `AppShell`'s `header`: title (Heading level 1, size sm), optional `meta` text and `actions` on the right. */
function AppShellHeader({ title, meta, actions }: AppShellHeaderProps) {
  return (
    <div className={styles.headerBar}>
      <Heading level={1} size="sm">{title}</Heading>
      {meta && <p className={styles.meta}>{meta}</p>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

AppShell.Header = AppShellHeader;
