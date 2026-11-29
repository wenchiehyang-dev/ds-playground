import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Tabs } from './Tabs';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  args: {
    'aria-label': 'Account settings',
    items: [
      { value: 'profile', label: 'Profile', content: 'Name, email and photo.' },
      { value: 'alerts', label: 'Alerts', content: 'Price and news alerts.' },
      { value: 'billing', label: 'Billing', content: 'Plan and invoices.' },
    ],
  },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    // Keyboard: focus the first tab, arrow right opens the second.
    await userEvent.click(canvas.getByRole('tab', { name: 'Profile' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Alerts' })).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByText('Price and news alerts.')).toBeVisible();
  },
};
export const SecondTabOpen: Story = { args: { defaultValue: 'alerts' } };
