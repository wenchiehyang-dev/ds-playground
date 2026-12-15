import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Table, type TableColumn } from './Table';
import { Delta } from '../Delta/Delta';
import { SymbolLogo } from '../SymbolLogo/SymbolLogo';
import { Tag } from '../Tag/Tag';

type Holding = { symbol: string; name: string; price: number; change: number; kind?: string };

const rows: Holding[] = [
  { symbol: 'ASML', name: 'ASML Holding', price: 642.3, change: 1.24 },
  { symbol: 'SAP', name: 'SAP SE', price: 231.85, change: -0.58 },
  { symbol: 'NESN', name: 'Nestlé', price: 84.12, change: 0.07 },
  { symbol: 'SIE', name: 'Siemens', price: 188.4, change: -1.91 },
];

const mixed: Holding[] = [
  { symbol: 'ASML', name: 'ASML Holding', price: 642.3, change: 2.42, kind: 'Stocks' },
  { symbol: 'SAP', name: 'SAP SE', price: 231.85, change: -0.58, kind: 'Stocks' },
  { symbol: 'SX5E', name: 'Euro Stoxx 50', price: 5184.32, change: -0.32, kind: 'Indices' },
  { symbol: 'DAX', name: 'DAX', price: 20412.88, change: 0.28, kind: 'Indices' },
  { symbol: 'EUR/USD', name: 'Euro / US dollar', price: 1.0754, change: -0.61, kind: 'Forex' },
];

const symbolColumn: TableColumn<Holding> = {
  key: 'symbol',
  header: 'Symbol',
  sortValue: (r) => r.symbol,
  render: (r) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-8)' }}>
      <SymbolLogo symbol={r.symbol} />
      <Tag category={r.kind === 'Stocks' ? 1 : r.kind === 'Forex' ? 3 : 4}>{r.symbol}</Tag>
    </span>
  ),
};

const columns: TableColumn<Holding>[] = [
  { key: 'symbol', header: 'Symbol', render: (r) => r.symbol, sortValue: (r) => r.symbol },
  { key: 'name', header: 'Name', render: (r) => r.name },
  { key: 'price', header: 'Price', align: 'end', render: (r) => r.price.toFixed(2), sortValue: (r) => r.price },
  { key: 'change', header: '1D', align: 'end', render: (r) => <Delta value={r.change} />, sortValue: (r) => r.change },
];

const meta = {
  title: 'Components/Table',
  component: Table<Holding>,
  args: { caption: 'Watchlist', columns, rows, getRowKey: (r: Holding) => r.symbol },
  argTypes: {
    caption: { control: 'text' },
    columns: { control: false },
    rows: { control: false },
    getRowKey: { control: false },
    defaultSort: { control: false },
    groupBy: { control: false },
    collapsibleGroups: { control: 'boolean' },
    reorderable: { control: 'boolean' },
    rowHeight: { control: 'inline-radio', options: ['default', 'tall'] },
  },
} satisfies Meta<typeof Table<Holding>>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Columns with `sortValue` are sortable: click the header, click again to reverse.
 * Numbers use `align: 'end'`. Cells can hold components, e.g. `Delta` for changes.
 */
export const Default: Story = {};

/**
 * `groupBy` puts rows under a heading row per group (name and count), as tall as a row; sorting stays inside each
 * group. `collapsibleGroups` makes each heading a button that folds its rows away. `reorderable` lets people drag a
 * header sideways (a focus-colored line shows where it lands) or press Alt+← / Alt+→ on a focused header.
 * `rowHeight="tall"` makes rows 80% taller, room for a `SymbolLogo` and a `Tag` in the first cell.
 */
export const GroupedTall: Story = {
  args: {
    caption: 'Watchlist by asset class',
    rows: mixed,
    columns: [symbolColumn, ...columns.slice(1)],
    groupBy: (r: Holding) => r.kind ?? 'Other',
    collapsibleGroups: true,
    reorderable: true,
    rowHeight: 'tall',
  },
};

// Interaction tests: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const SortTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    const priceHeader = canvas.getByRole('columnheader', { name: /Price/ });
    await userEvent.click(canvas.getByRole('button', { name: /Price/ }));
    await expect(priceHeader).toHaveAttribute('aria-sort', 'ascending');
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent('NESN');
    await userEvent.click(canvas.getByRole('button', { name: /Price/ }));
    await expect(priceHeader).toHaveAttribute('aria-sort', 'descending');
    await expect(canvas.getAllByRole('row')[1]).toHaveTextContent('ASML');
  },
};

export const GroupSortTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { rows: mixed, groupBy: (r: Holding) => r.kind ?? 'Other' },
  play: async ({ canvas, userEvent }) => {
    const groups = canvas.getAllByRole('columnheader', { name: /·/ });
    await expect(groups.map((g) => g.textContent)).toEqual(['Stocks · 2', 'Indices · 2', 'Forex · 1']);
    // Sorting by price ascending keeps the groups: SAP before ASML inside Stocks, Stocks still first.
    await userEvent.click(canvas.getByRole('button', { name: /Price/ }));
    const rowsText = canvas.getAllByRole('row').map((r) => r.textContent ?? '');
    await expect(rowsText[1]).toContain('Stocks');
    await expect(rowsText[2]).toContain('SAP');
    await expect(rowsText[3]).toContain('ASML');
  },
};

export const CollapseTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { rows: mixed, groupBy: (r: Holding) => r.kind ?? 'Other', collapsibleGroups: true },
  play: async ({ canvas, userEvent }) => {
    const stocks = canvas.getByRole('button', { name: 'Stocks · 2' });
    await expect(stocks).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(stocks);
    await expect(stocks).toHaveAttribute('aria-expanded', 'false');
    // Collapsed rows stay in the table (so columns keep their widths) but are hidden.
    await expect(canvas.getByText('ASML')).not.toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('ASML')).toBeVisible();
  },
};

export const ReorderKeyboardTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { reorderable: true },
  play: async ({ canvas, userEvent }) => {
    const headers = () => canvas.getAllByRole('columnheader').map((h) => h.textContent?.replace(/[▲▼]/g, ''));
    await expect(headers()).toEqual(['Symbol', 'Name', 'Price', '1D']);
    canvas.getByRole('button', { name: /Price/ }).focus();
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
    await expect(headers()).toEqual(['Symbol', 'Price', 'Name', '1D']);
    await expect(canvas.getByRole('button', { name: /Price/ })).toHaveFocus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{ArrowRight}{/Alt}');
    await expect(headers()).toEqual(['Symbol', 'Name', '1D', 'Price']);
    // Cells follow their header.
    await expect(canvas.getAllByRole('row')[1].lastChild).toHaveTextContent(/\d+\.\d{2}$/);
  },
};
