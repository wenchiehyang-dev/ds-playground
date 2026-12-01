import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Download, Plus, Search } from 'lucide-react';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'centered' },
  args: {
    children: 'Save changes',
    variant: 'primary',
    size: 'md',
    disabled: false,
    iconOnly: false,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text', description: 'Button label. Start with a verb.' },
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    disabled: { control: 'boolean' },
    icon: {
      control: 'select',
      options: ['none', 'Download', 'Plus', 'Search'],
      mapping: { none: undefined, Download, Plus, Search },
      description: 'Leading lucide-react icon component.',
    },
    iconOnly: { control: 'boolean', description: 'Icon only. Requires aria-label (set to the label text here).' },
    'aria-label': { control: 'text' },
    type: { control: false },
    onClick: { table: { category: 'Events' } },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls to try every variant, size, icon and the disabled state.
 * For `iconOnly`, also fill in `aria-label`.
 */
export const Default: Story = {};

/** A primary and a secondary action together, as in a form footer or dialog. */
export const ButtonSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
      <Button variant="secondary">Cancel</Button>
      <Button>Save changes</Button>
    </div>
  ),
};

// Interaction tests: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const ClickTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button'));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const DisabledTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button')).toBeDisabled();
  },
};
