import type { Meta, StoryObj } from '@storybook/react-vite';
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

export const Default: Story = {};
export const SecondTabOpen: Story = { args: { defaultValue: 'alerts' } };
