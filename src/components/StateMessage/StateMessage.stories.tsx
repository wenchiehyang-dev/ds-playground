import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { StateMessage } from './StateMessage';

const onRetry = fn();

const meta = {
  title: 'Components/StateMessage',
  component: StateMessage,
  parameters: { layout: 'padded' },
  args: { tone: 'empty', title: 'No rates for this range', description: 'The ECB publishes on business days only.' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['empty', 'error'] },
    title: { control: 'text' },
    description: { control: 'text' },
    action: { control: false, description: 'Slot, e.g. a small secondary Button.' },
  },
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
} satisfies Meta<typeof StateMessage>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Empty: nothing to show yet. Title in `--color-text-default`, description in `--color-text-subtle`. */
export const Default: Story = {};

/** Error: title in `--color-text-danger`, announced with `role="alert"`. Offer a way out, e.g. Retry. */
export const ErrorState: Story = {
  args: {
    tone: 'error',
    title: "Couldn't load rates",
    description: 'Request failed (503).',
    action: <Button variant="secondary" size="sm" onClick={onRetry}>Retry</Button>,
  },
};

/** Inside a widget: keep the Card and its title, so the user sees which widget failed. */
export const InACard: Story = {
  args: ErrorState.args,
  render: (args) => (
    <Card title="EUR/USD" fullWidth elevation="raised" density="compact">
      <StateMessage {...args} />
    </Card>
  ),
};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const RetryTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: ErrorState.args,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent("Couldn't load rates");
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(onRetry).toHaveBeenCalled();
  },
};
