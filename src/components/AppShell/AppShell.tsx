import type { HTMLAttributes, ReactNode } from 'react';
import { Heading } from '../Heading/Heading';
import styles from './AppShell.module.css';

export type AppShellProps = HTMLAttributes<HTMLDivElement> & {
  /** Optional full-width bar above everything: a `TopNav` (product name, search, sections, account). Never scrolls. */
  topBar?: ReactNode;
  /**
   * cards (default) = nav, content and panel are separate raised cards on the page background, with one padding and gap.
   * flat = one surface edge to edge: no outer padding, the top bar, nav and panel are divided from the main area by
   * 1px `--color-border-separator` lines, and `SideNav`/`SidePanel` drop their card look. Widgets inside then use
   * `Card elevation="flat"`, grouped by white space and section titles instead of boxes.
   */
  frame?: 'cards' | 'flat';
  /** Optional left navigation, full height: a `SideNav` (add `collapsible` so it folds to icons). Stays put while the main area scrolls. */
  nav?: ReactNode;
  /** Optional top bar over the main area: an `AppShell.Header`. Stays put while the main area scrolls. */
  header?: ReactNode;
  /** Optional right panel, full height: a `SidePanel`. Scrolls on its own. */
  panel?: ReactNode;
  /** The main area: one or more `WidgetGrid`s. The only part of the page that scrolls. */
  children: ReactNode;
};

/**
 * The outer frame of a screen: optional `topBar` (full width), `nav` (left), `header` (top of the main area),
 * main area and optional `panel` (right). `frame="flat"` makes it one surface divided by separator lines.
 * It owns the layout so screens don't write it: full stage height (`100cqh`), the page background,
 * one outer padding and one gap (`--space-16`, the same gap as `WidgetGrid`, so widget edges line up with the
 * header and the panel), and the scroll rules: the page never scrolls, the main area scrolls with a visible
 * scrollbar, the panel scrolls on its own.
 * Several `WidgetGrid`s in the main area stack with the same gap; give the last one `fill` to reach the bottom.
 * Density is not a prop: put `data-density="compact"` on the AppShell, like any screen root.
 */
export function AppShell({ topBar, frame = 'cards', nav, header, panel, children, className, ...rest }: AppShellProps) {
  return (
    <div
      className={[styles.shell, frame === 'flat' ? styles.flat : '', className].filter(Boolean).join(' ')}
      data-frame={frame}
      {...rest}
    >
      {topBar && <div className={styles.topBar}>{topBar}</div>}
      <div className={styles.row}>
        {nav && <div className={styles.nav}>{nav}</div>}
        <div className={[styles.content, header ? styles.withHeader : ''].filter(Boolean).join(' ')}>
          {header && <div className={styles.header}>{header}</div>}
          <main className={styles.main}>{children}</main>
        </div>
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
