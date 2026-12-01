import { useState, type ReactNode } from 'react';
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
};

/**
 * Data table with sortable columns. Click a sortable header to sort; click again to reverse.
 * The sort arrow sits after the label and shows on the sorted column, or on hover/focus elsewhere.
 * All figures are tabular; number columns (`align: 'end'`) are right-aligned so digits line up.
 * Header on `--color-surface-subtle`, rows divided by `--color-border-subtle`, row hover on `--color-surface-subtle`.
 * Scrolls sideways inside its container when it is too wide.
 */
export function Table<Row>({ caption, columns, rows, getRowKey, defaultSort }: TableProps<Row>) {
  const [sort, setSort] = useState<TableSort | undefined>(defaultSort);

  const sortColumn = columns.find((column) => column.key === sort?.key);
  const sortedRows = sortColumn?.sortValue
    ? [...rows].sort((a, b) => {
        const av = sortColumn.sortValue!(a);
        const bv = sortColumn.sortValue!(b);
        const order = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
        return sort!.direction === 'ascending' ? order : -order;
      })
    : rows;

  function toggle(key: string) {
    setSort((current) =>
      current?.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    );
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const alignClass = column.align === 'end' ? styles.end : '';
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={[styles.th, alignClass].join(' ')}
                  aria-sort={active ? sort!.direction : undefined}
                >
                  {column.sortValue ? (
                    <button type="button" className={styles.sortButton} onClick={() => toggle(column.key)}>
                      {column.header}
                      <span className={[styles.sortIcon, active ? styles.sortIconActive : ''].join(' ')} aria-hidden="true">
                        {active ? (sort!.direction === 'ascending' ? '▲' : '▼') : '▲'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr key={getRowKey(row)} className={styles.row}>
              {columns.map((column) => (
                <td key={column.key} className={[styles.td, column.align === 'end' ? styles.end : ''].join(' ')}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
