import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Card } from '../Card/Card';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { layout: 'padded' },
  args: { variant: 'text', lines: 3 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['text', 'block'] },
    lines: { control: { type: 'number', min: 1, max: 8 }, if: { arg: 'variant', eq: 'text' } },
    height: { control: { type: 'number', min: 16, max: 400 }, if: { arg: 'variant', eq: 'block' } },
    label: { control: 'text' },
  },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Text lines in `--color-surface-subtle`; the last line is shorter. The bars pulse, and stay still with reduced motion.
 * Screen readers hear `label` ("Loading") once.
 */
export const Default: Story = {};

/** A box with a fixed `height` in px, e.g. where a chart will be. Match the chart's height so nothing jumps. */
export const Block: Story = { args: { variant: 'block', height: 160 } };

/** Loading state of a dashboard widget: keep the Card and its title, replace only the content. */
export const InACard: Story = {
  args: { variant: 'block', height: 120 },
  render: (args) => (
    <Card title="EUR/USD" fullWidth elevation="raised" density="compact">
      <Skeleton {...args} />
    </Card>
  ),
};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const StatusTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { label: 'Loading rates' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading rates');
  },
};
