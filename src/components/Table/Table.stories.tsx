import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Table, type TableColumn } from './Table';
import { Delta } from '../Delta/Delta';

type Holding = { symbol: string; name: string; price: number; change: number };

const rows: Holding[] = [
  { symbol: 'ASML', name: 'ASML Holding', price: 642.3, change: 1.24 },
  { symbol: 'SAP', name: 'SAP SE', price: 231.85, change: -0.58 },
  { symbol: 'NESN', name: 'Nestlé', price: 84.12, change: 0.07 },
  { symbol: 'SIE', name: 'Siemens', price: 188.4, change: -1.91 },
];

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
  },
} satisfies Meta<typeof Table<Holding>>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Columns with `sortValue` are sortable: click the header, click again to reverse.
 * Numbers use `align: 'end'`. Cells can hold components, e.g. `Delta` for changes.
 */
export const Default: Story = {};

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
