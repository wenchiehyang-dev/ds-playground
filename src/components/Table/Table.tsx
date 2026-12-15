import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { iconProps } from '../icons';
import styles from './Table.module.css';

export type TableColumn<Row> = {
  /** Unique id for the column. */
  key: string;
  /** Column heading. */
  header: string;
  /** Cell content for a row. */
  render: (row: Row) => ReactNode;
  /** end = right-aligned with tabular figures. Use for numbers. */
  align?: 'start' | 'end';
  /** Makes the column sortable: return the value to sort by. */
  sortValue?: (row: Row) => string | number;
};

export type TableSort = { key: string; direction: 'ascending' | 'descending' };

export type TableProps<Row> = {
  /** Describes the table for screen readers, e.g. "Euro exchange rates". Shown only to assistive tech. */
  caption: string;
  /** Columns, in order. */
  columns: TableColumn<Row>[];
  /** The data. */
  rows: Row[];
  /** Stable key for each row, e.g. its id. */
  getRowKey: (row: Row) => string;
  /** Sort applied on first render. Without it, rows keep their given order. */
  defaultSort?: TableSort;
  /**
   * Groups rows under a heading row, e.g. by asset class. Return the group's name for a row. Groups appear in the
   * order their first row has in `rows`; sorting reorders rows inside each group, never across groups.
   * The heading shows the name and the row count, e.g. "Stocks · 6", and is as tall as a row.
   */
  groupBy?: (row: Row) => string;
  /** With `groupBy`: each group heading is a button that collapses and expands its rows (all start expanded). */
  collapsibleGroups?: boolean;
  /**
   * Lets people reorder columns: drag a header sideways, or focus a header and press Alt+← / Alt+→.
   * The order lives in the table (it resets on reload); new columns join at the end.
   */
  reorderable?: boolean;
  /**
   * default = compact rows for dense data. tall = 80% taller rows, room for a logo or tag in a cell (a watchlist).
   */
  rowHeight?: 'default' | 'tall';
};

/** The saved order, minus columns that are gone, plus new columns at the end. */
function reconcile(order: string[], keys: string[]) {
  return [...order.filter((k) => keys.includes(k)), ...keys.filter((k) => !order.includes(k))];
}

type Drag = { key: string; pointerId: number; startX: number; active: boolean; target: number };

/**
 * Data table with sortable columns. Click a sortable header to sort; click again to reverse.
 * The sort arrow sits after the label and shows on the sorted column, or on hover/focus elsewhere.
 * All figures are tabular; number columns (`align: 'end'`) are right-aligned so digits line up, and the last column
 * (whichever it is after reordering) is always right-aligned, so the table ends on a straight edge.
 * Headers in Label S medium on `--color-surface-subtle`, rows divided by `--color-border-subtle`, row hover on `--color-surface-subtle`.
 * Scrolls sideways inside its container when it is too wide.
 * Optional: `groupBy` puts rows under heading rows (one `<tbody>` per group), `collapsibleGroups` lets each group
 * fold away, `reorderable` lets people drag (or Alt+arrow) columns into their own order, and `rowHeight="tall"`
 * makes rows 80% taller.
 */
export function Table<Row>({
  caption,
  columns,
  rows,
  getRowKey,
  defaultSort,
  groupBy,
  collapsibleGroups = false,
  reorderable = false,
  rowHeight = 'default',
}: TableProps<Row>) {
  const [sort, setSort] = useState<TableSort | undefined>(defaultSort);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const [order, setOrder] = useState<string[]>(() => columns.map((c) => c.key));
  const [drag, setDrag] = useState<Drag | undefined>(undefined);
  const [announcement, setAnnouncement] = useState('');
  const headRow = useRef<HTMLTableRowElement>(null);
  const focusAfterMove = useRef<string | undefined>(undefined);
  const justDragged = useRef(false);

  const keys = columns.map((c) => c.key);
  const ordered = reorderable ? reconcile(order, keys).map((k) => columns.find((c) => c.key === k)!) : columns;

  // Keep focus on a header that moved with the keyboard (React moves its node, which can drop focus).
  useEffect(() => {
    const key = focusAfterMove.current;
    if (!key) return;
    focusAfterMove.current = undefined;
    headRow.current?.querySelector<HTMLElement>(`[data-column="${CSS.escape(key)}"] [data-header-focus]`)?.focus();
  });

  const sortColumn = columns.find((column) => column.key === sort?.key);
  const sortedRows = sortColumn?.sortValue
    ? [...rows].sort((a, b) => {
        const av = sortColumn.sortValue!(a);
        const bv = sortColumn.sortValue!(b);
        const result = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
        return sort!.direction === 'ascending' ? result : -result;
      })
    : rows;

  // One group per name, in the order of first appearance; each keeps the sorted order of its rows.
  const groups: { name: string; rows: Row[] }[] = [];
  if (groupBy) {
    const byName = new Map<string, Row[]>();
    for (const row of rows) {
      const name = groupBy(row);
      if (!byName.has(name)) {
        byName.set(name, []);
        groups.push({ name, rows: [] });
      }
    }
    for (const row of sortedRows) byName.get(groupBy(row))!.push(row);
    for (const group of groups) group.rows = byName.get(group.name)!;
  }

  const lastKey = ordered[ordered.length - 1]?.key;
  // Collapsed rows stay in the table with `visibility: collapse`: hidden (also from screen readers and Tab) but
  // still counted for column widths, so columns don't jump when a group opens or closes.
  const renderRow = (row: Row, hidden = false) => (
    <tr key={getRowKey(row)} className={[styles.row, hidden ? styles.collapsedRow : ''].join(' ')}>
      {ordered.map((column) => (
        <td
          key={column.key}
          className={[styles.td, column.align === 'end' ? styles.end : '', column.key === lastKey ? styles.lastColumn : ''].join(' ')}
        >
          {column.render(row)}
        </td>
      ))}
    </tr>
  );

  function toggleSort(key: string) {
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    );
  }

  function toggleGroup(name: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  /** Moves a column to position `to` (0 = first), counted in the order before the move. */
  function move(key: string, to: number) {
    const current = reconcile(order, keys);
    const from = current.indexOf(key);
    const next = current.filter((k) => k !== key);
    const index = Math.max(0, Math.min(next.length, to > from ? to - 1 : to));
    next.splice(index, 0, key);
    if (next.join() === current.join()) return;
    setOrder(next);
    const header = columns.find((c) => c.key === key)!.header;
    setAnnouncement(`${header} moved to column ${index + 1} of ${next.length}.`);
  }

  // --- Reordering with the keyboard: Alt+← / Alt+→ on a focused header --------------------------------------
  function onHeaderKeyDown(event: KeyboardEvent, key: string) {
    if (!reorderable || !event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    const index = ordered.findIndex((c) => c.key === key);
    focusAfterMove.current = key;
    move(key, event.key === 'ArrowLeft' ? index - 1 : index + 2);
  }

  // --- Reordering with the pointer: drag a header sideways (past a small threshold, so clicks still sort) -----
  /** Insertion point for the pointer: before the column whose middle it hasn't passed yet. */
  function targetAt(x: number) {
    const cells = [...(headRow.current?.children ?? [])] as HTMLElement[];
    const index = cells.findIndex((cell) => {
      const r = cell.getBoundingClientRect();
      return x < r.left + r.width / 2;
    });
    return index === -1 ? cells.length : index;
  }

  function onPointerDown(event: PointerEvent<HTMLTableCellElement>, key: string) {
    if (!reorderable || event.button !== 0) return;
    setDrag({ key, pointerId: event.pointerId, startX: event.clientX, active: false, target: -1 });
  }

  function onPointerMove(event: PointerEvent<HTMLTableCellElement>) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const active = drag.active || Math.abs(event.clientX - drag.startX) > 4;
    if (active && !drag.active) event.currentTarget.setPointerCapture(event.pointerId);
    if (active) setDrag({ ...drag, active, target: targetAt(event.clientX) });
  }

  function onPointerUp(event: PointerEvent<HTMLTableCellElement>) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (drag.active) {
      justDragged.current = true; // the click that follows the drop must not sort
      window.setTimeout(() => (justDragged.current = false), 0); // no click came (dropped on another header)
      move(drag.key, drag.target);
    }
    setDrag(undefined);
  }

  const dropIndex = drag?.active ? drag.target : -1;
  const dragIndex = drag?.active ? ordered.findIndex((c) => c.key === drag.key) : -1;
  const showDrop = dropIndex !== -1 && dropIndex !== dragIndex && dropIndex !== dragIndex + 1;

  return (
    <div className={styles.wrapper}>
      <table
        className={[styles.table, rowHeight === 'tall' ? styles.tall : '', drag?.active ? styles.dragging : ''].join(' ')}
      >
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr ref={headRow}>
            {ordered.map((column, index) => {
              const active = sort?.key === column.key;
              const classes = [
                styles.th,
                column.align === 'end' ? styles.end : '',
                column.key === lastKey ? styles.lastColumn : '',
                reorderable ? styles.movable : '',
                drag?.active && drag.key === column.key ? styles.dragged : '',
                showDrop && dropIndex === index ? styles.dropBefore : '',
                showDrop && dropIndex === ordered.length && index === ordered.length - 1 ? styles.dropAfter : '',
              ];
              const reorderHint = reorderable ? { 'aria-keyshortcuts': 'Alt+ArrowLeft Alt+ArrowRight' } : {};
              return (
                <th
                  key={column.key}
                  scope="col"
                  data-column={column.key}
                  className={classes.join(' ')}
                  aria-sort={active ? sort!.direction : undefined}
                  onKeyDown={(event) => onHeaderKeyDown(event, column.key)}
                  onPointerDown={(event) => onPointerDown(event, column.key)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => setDrag(undefined)}
                  onClickCapture={(event) => {
                    if (justDragged.current) {
                      justDragged.current = false;
                      event.stopPropagation();
                      event.preventDefault();
                    }
                  }}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => toggleSort(column.key)}
                      data-header-focus
                      {...reorderHint}
                    >
                      {column.header}
                      <span className={[styles.sortIcon, active ? styles.sortIconActive : ''].join(' ')} aria-hidden="true">
                        {active ? (sort!.direction === 'ascending' ? '▲' : '▼') : '▲'}
                      </span>
                    </button>
                  ) : reorderable ? (
                    // Not sortable, but it still needs a focus stop to be moved with the keyboard.
                    <span className={styles.headerLabel} tabIndex={0} data-header-focus {...reorderHint}>
                      {column.header}
                    </span>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        {groupBy ? (
          groups.map((group) => {
            const open = !collapsed.has(group.name);
            const label = (
              <>
                {group.name}
                <span className={styles.groupCount}> · {group.rows.length}</span>
              </>
            );
            return (
              <tbody key={group.name} className={[styles.group, open ? '' : styles.groupCollapsed].join(' ')}>
                <tr>
                  <th scope="colgroup" colSpan={ordered.length} className={styles.groupHead}>
                    {collapsibleGroups ? (
                      <button type="button" className={styles.groupToggle} aria-expanded={open} onClick={() => toggleGroup(group.name)}>
                        <ChevronDown {...iconProps} className={styles.groupChevron} />
                        {label}
                      </button>
                    ) : (
                      <span className={styles.groupLabel}>{label}</span>
                    )}
                  </th>
                </tr>
                {group.rows.map((row) => renderRow(row, !open))}
              </tbody>
            );
          })
        ) : (
          <tbody>{sortedRows.map((row) => renderRow(row))}</tbody>
        )}
      </table>
      {reorderable && (
        <div className={styles.live} aria-live="polite">
          {announcement}
        </div>
      )}
    </div>
  );
}
