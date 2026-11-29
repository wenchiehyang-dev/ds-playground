import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Delta } from './Delta';

const meta = {
  title: 'Components/Delta',
  component: Delta,
  parameters: { layout: 'centered' },
  args: { value: 0.42, format: 'percent' },
  argTypes: {
    value: { control: { type: 'number', step: 0.01 }, description: 'Try a negative value or 0.' },
    format: { control: 'inline-radio', options: ['percent', 'number'] },
    decimals: { control: { type: 'number', min: 0, max: 6 } },
  },
} satisfies Meta<typeof Delta>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls for value, format and decimals.
 * Up = `--color-status-positive`, down = `--color-status-danger`, zero = `--color-text-subtle`.
 */
export const Default: Story = {};

// Interaction tests: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const FormatTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  render: () => (
    <div>
      <Delta value={0.4249} />
      <Delta value={-0.0021} format="number" />
      <Delta value={-0.001} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('+0.42%')).toBeInTheDocument();
    await expect(canvas.getByText('−0.0021')).toBeInTheDocument();
    await expect(canvas.getByText('0.00%')).toBeInTheDocument();
  },
};
