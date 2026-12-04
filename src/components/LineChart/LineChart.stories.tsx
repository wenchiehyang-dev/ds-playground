import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card } from '../Card/Card';
import { LineChart, type ChartPoint } from './LineChart';

/** Deterministic business-day series for stories: a gentle wave plus a trend. */
function series(days: number, start = 1.08, drift = 0.0002): ChartPoint[] {
  const points: ChartPoint[] = [];
  const date = new Date(Date.UTC(2026, 11, 1));
  date.setUTCDate(date.getUTCDate() - Math.round(days * 1.4));
  for (let i = 0; points.length < days; i++) {
    date.setUTCDate(date.getUTCDate() + 1);
    const day = date.getUTCDay();
    if (day === 0 || day === 6) continue;
    const n = points.length;
    points.push({ date: date.toISOString().slice(0, 10), value: Number((start + n * drift + Math.sin(n / 6) * 0.006 + Math.sin(n / 1.7) * 0.0015).toFixed(4)) });
  }
  return points;
}

const meta = {
  title: 'Components/LineChart',
  component: LineChart,
  parameters: { layout: 'padded' },
  args: { points: series(64), label: 'EUR/USD', height: 240 },
  argTypes: {
    points: { control: false, description: 'Oldest first; at least 2 points.' },
    label: { control: 'text' },
    height: { control: { type: 'number', min: 120, max: 480, step: 20 } },
    formatValue: { control: false },
  },
} satisfies Meta<typeof LineChart>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One series: `--color-dataviz-primary` line over a 24%→0% gradient area, gridlines in `--color-dataviz-grid`.
 * The line is labeled at its end (name + last value), so there is no legend.
 * Fills the container's width; set `height` in px. Values default to 4 decimals.
 */
export const Default: Story = {};

/**
 * Inside a compact dashboard card. Long ranges tick every month (every 2nd month past 6, with the year on January);
 * ranges under two months tick on Mondays.
 */
export const InACard: Story = {
  args: { points: series(255, 1.05, 0.00018), label: 'EUR/USD', height: 200 },
  render: (args) => (
    <Card title="EUR/USD · 1 year" fullWidth elevation="raised" density="compact">
      <LineChart {...args} />
    </Card>
  ),
};

/** Fewer than 2 points draws nothing: show a `StateMessage` instead. */
export const TooFewPoints: Story = { args: { points: series(1) } };

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const SummaryTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    const chart = await canvas.findByRole('img');
    await expect(chart.getAttribute('aria-label')).toMatch(/^EUR\/USD, .* low \d\.\d{4}, high \d\.\d{4}\.$/);
  },
};
