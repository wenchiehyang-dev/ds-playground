import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Tabs } from './Tabs';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  args: {
    'aria-label': 'Account settings',
    defaultValue: 'profile',
    size: 'md',
    variant: 'line',
    items: [
      { value: 'profile', label: 'Profile', content: 'Name, email and photo.' },
      { value: 'alerts', label: 'Alerts', content: 'Price and news alerts.' },
      { value: 'billing', label: 'Billing', content: 'Plan and invoices.' },
    ],
  },
  argTypes: {
    defaultValue: { control: 'inline-radio', options: ['profile', 'alerts', 'billing'] },
    items: { control: 'object' },
    variant: { control: 'inline-radio', options: ['line', 'segmented'], description: 'segmented: small pill group for ranges and filters.' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'sm: dense widgets.' },
  },
  // Remount when the open tab changes in the controls, so the control always applies.
  render: (args) => <Tabs key={args.defaultValue} {...args} />,
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls to change which tab is open or edit the tab labels. */
export const Default: Story = {};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const KeyboardTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Profile' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Alerts' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByText('Price and news alerts.')).toBeVisible();
  },
};
