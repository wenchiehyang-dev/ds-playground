import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { RingChart } from './RingChart';

const meta = {
  title: 'Components/RingChart',
  component: RingChart,
  parameters: { layout: 'centered' },
  args: {
    label: 'Watchlist by asset class',
    segments: [
      { label: 'Stocks', value: 6, category: 1 },
      { label: 'Futures', value: 4, category: 2 },
      { label: 'Forex', value: 4, category: 3 },
      { label: 'Indices', value: 3, category: 4 },
      { label: 'Crypto', value: 2, category: 5 },
    ],
    centerValue: '19',
    centerLabel: 'symbols',
    size: 112,
  },
  argTypes: {
    segments: { control: false },
    label: { control: 'text' },
    centerValue: { control: 'text' },
    centerLabel: { control: 'text' },
    size: { control: { type: 'range', min: 64, max: 200, step: 8 } },
  },
  decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
} satisfies Meta<typeof RingChart>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Parts of a whole, largest first, each in its kind's categorical color (`category`), so Stocks stays blue
 * whatever its rank. Every part is labeled in the list with its value and share right after the label.
 */
export const Default: Story = {};

/** Two parts without `category`: they take colors 1 and 2 by position. */
export const TwoParts: Story = {
  args: { segments: [{ label: 'Long', value: 70 }, { label: 'Short', value: 30 }], centerValue: '70%', centerLabel: 'long' },
};

// Test: the list carries the data for screen readers. Hidden from the sidebar, docs and the MCP manifest.
export const ListTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure', { name: 'Watchlist by asset class' })).toBeInTheDocument();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5);
    await expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent('Stocks632%');
  },
};
