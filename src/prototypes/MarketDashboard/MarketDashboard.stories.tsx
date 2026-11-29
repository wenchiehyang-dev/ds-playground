import type { Meta, StoryObj } from '@storybook/react-vite';
import { MarketDashboard, MarketDashboardView } from './MarketDashboard';

const meta = {
  title: 'Prototypes/Market dashboard',
  component: MarketDashboard,
  tags: ['!autodocs', '!manifest'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof MarketDashboard>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Real data from the Frankfurter API. */
export const Live: Story = {};

// The states below render the pure view with a fixed state: no network.
const noop = () => {};

export const Loading: Story = {
  render: () => <MarketDashboardView state={{ status: 'loading' }} onRetry={noop} />,
};

export const Error: Story = {
  render: () => (
    <MarketDashboardView state={{ status: 'error', message: 'Request failed (503)' }} onRetry={noop} />
  ),
};

export const Empty: Story = {
  render: () => <MarketDashboardView state={{ status: 'empty' }} onRetry={noop} />,
};
