import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stat } from './Stat';

const meta = {
  title: 'Components/Stat',
  component: Stat,
  parameters: { layout: 'centered' },
  args: {
    label: 'EUR/USD',
    value: '1.0957',
    unit: 'USD',
    change: { value: '0.0018 (−0.16%)', direction: 'down' },
    size: 'lg',
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text', description: 'Preformatted, fixed decimals.' },
    unit: { control: 'text' },
    change: { control: 'object', description: '{ value, direction: up | down | flat }. Remove to hide the change line.' },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    chart: { control: false, description: 'Slot for a sparkline.' },
  },
} satisfies Meta<typeof Stat>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls for label, value, unit, change and size.
 * `lg` is for headline KPIs (40px, tight letter-spacing); `md` (24px) for secondary stats.
 */
export const Default: Story = {};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const ChangeTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1.0957')).toBeInTheDocument();
    await expect(canvas.getByText(/Down/)).toHaveTextContent('Down 0.0018 (−0.16%)');
  },
};
