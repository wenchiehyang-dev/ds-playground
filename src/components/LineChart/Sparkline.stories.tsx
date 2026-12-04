import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Delta } from '../Delta/Delta';
import { Stat } from '../Stat/Stat';
import type { ChartPoint } from './LineChart';
import { Sparkline } from './Sparkline';

const points: ChartPoint[] = [11.52, 11.49, 11.55, 11.6, 11.58, 11.62, 11.57, 11.51, 11.47, 11.5, 11.44, 11.41, 11.46, 11.43, 11.38, 11.4, 11.36, 11.39, 11.35, 11.31, 11.33].map(
  (value, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, value }),
);

const meta = {
  title: 'Components/Sparkline',
  component: Sparkline,
  parameters: { layout: 'centered' },
  args: { points, label: 'EUR/SEK, last 30 days', height: 32 },
  argTypes: {
    points: { control: false, description: 'Oldest first; at least 2 points.' },
    label: { control: 'text', description: 'Screen-reader name.' },
    height: { control: { type: 'number', min: 16, max: 96 } },
    tone: { control: 'inline-radio', options: ['primary', 'muted'] },
  },
  decorators: [(Story) => <div style={{ width: 160 }}><Story /></div>],
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A trend at a glance: one `--color-dataviz-primary` line, no axes or labels.
 * Fills its container's width. Always pair it with the number and change in text.
 */
export const Default: Story = {};

/** In `Stat`'s `chart` slot, under the value and change. */
export const InAStat: Story = {
  render: (args) => (
    <Stat label="EUR/SEK" value="11.3100" change={{ value: '0.0200 (−0.18%)', direction: 'down' }} chart={<Sparkline {...args} />} />
  ),
};

/**
 * `tone="muted"`: for many sparklines side by side, such as a trend column in a table.
 * The screen keeps one `--color-dataviz-primary` series; the sparklines stay in the background.
 */
export const Muted: Story = { args: { tone: 'muted' } };

/** In a list row, next to the value and a `Delta`. */
export const InARow: Story = {
  decorators: [(Story) => <div style={{ width: 320 }}><Story /></div>],
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: '3rem 1fr auto auto', gap: 12, alignItems: 'center', fontFamily: 'var(--font-family-sans)', fontSize: 14, fontVariantNumeric: 'tabular-nums', color: 'var(--color-text-default)' }}>
      <span>SEK</span>
      <Sparkline {...args} height={24} />
      <span>11.3100</span>
      <Delta value={-1.82} />
    </div>
  ),
};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const LabelTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: /^EUR\/SEK, last 30 days/ })).toBeInTheDocument();
  },
};
