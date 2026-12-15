import type { HTMLAttributes, ReactNode } from 'react';
import styles from './WidgetGrid.module.css';

export type WidgetGridProps = HTMLAttributes<HTMLDivElement> & {
  /** Grow to the bottom of `AppShell`'s main area; the grid's rows share the extra height. Use on the last grid. */
  fill?: boolean;
  /** `WidgetGrid.Item`s. */
  children: ReactNode;
};

type Span = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type WidgetGridItemProps = HTMLAttributes<HTMLDivElement> & {
  /** Columns out of 12. */
  span: Span;
  /**
   * Columns out of 12 on a medium grid (720–960px wide, e.g. 1440px with nav and panel open), instead of the
   * default there (1–2 → 4, 3 → 6, 4+ → 12). For widgets that stay readable narrower, e.g. a headline number at 4
   * beside a text widget at 8. Make each row add up to 12. Leave out for tables of numbers: they need the full width.
   */
  spanMedium?: Span;
  /**
   * Make this item a grid on the parent's own column lines (CSS subgrid), for a stack of smaller widgets
   * beside a tall one. Its children are `WidgetGrid.Item`s again; their `span` counts inside this item.
   */
  subgrid?: boolean;
  children: ReactNode;
};

/**
 * The 12-column grid for widgets in `AppShell`'s main area.
 * - **One gap**, built in (`--space-16`, the AppShell gap; `--space-32` inside `AppShell frame="flat"`): there is no
 *   gap prop, so every screen spaces widgets the same.
 * - **Equal height:** an item stretches its card (`Card` with `fullWidth`) to the row's height.
 * - **Edges line up:** every item starts and ends on one of the 12 column lines; use `subgrid` instead of nesting
 *   a separate layout, so a stack of small widgets stays on the same lines as the rows above.
 * - **`fill`:** the grid grows to the bottom of the main area, so widgets end level with the side panel.
 * - **Medium** (the grid 720–960px wide): items of 1–2 columns take 4, 3 take 6, wider items all 12, unless an item
 *   sets `spanMedium`.
 * - **Narrow** (the grid itself under 720px wide): items of 1–3 columns take 6, wider items take all 12.
 *   Inside a `subgrid` under about 400px wide, items take its full width and stack.
 * Several grids stack in the main area with the same gap; their columns line up because they share the width.
 */
export function WidgetGrid({ fill = false, className, children, ...rest }: WidgetGridProps) {
  return (
    <div className={[styles.root, fill ? styles.fill : '', className].filter(Boolean).join(' ')} {...rest}>
      <div className={styles.grid}>{children}</div>
    </div>
  );
}

/** One cell of a `WidgetGrid`: `span` columns out of 12. Put one widget (a `Card` with `fullWidth`) inside. */
function WidgetGridItem({ span, spanMedium, subgrid = false, className, children, ...rest }: WidgetGridItemProps) {
  return (
    <div
      className={[styles.item, styles[`span${span}`], spanMedium ? styles[`medium${spanMedium}`] : '', subgrid ? styles.subgrid : '', className]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

WidgetGrid.Item = WidgetGridItem;
