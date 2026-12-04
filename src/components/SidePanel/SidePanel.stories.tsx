import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { TextField } from '../TextField/TextField';
import { SidePanel } from './SidePanel';

const meta = {
  title: 'Components/SidePanel',
  component: SidePanel,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Assistant',
    defaultOpen: true,
    resizable: true,
    onOpenChange: fn(),
    children: Array.from({ length: 12 }, (_, i) => <p key={i}>Panel content, paragraph {i + 1}. Scrolls inside the panel.</p>),
  },
  argTypes: {
    title: { control: 'text' },
    defaultOpen: { control: 'boolean', description: 'Open on first render.' },
    resizable: { control: 'boolean', description: 'Show the resize handle on the left edge.' },
    actions: { control: false, description: 'Slot next to the title, e.g. a Badge.' },
    footer: { control: false, description: 'Pinned to the bottom; never scrolls.' },
    open: { control: false },
    onOpenChange: { table: { category: 'Events' } },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      <div
        data-density="compact"
        style={{ display: 'flex', justifyContent: 'flex-end', height: '100vh', padding: 16, boxSizing: 'border-box', background: 'var(--color-surface-page)' }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Collapse with the button next to the title; drag the left edge, or focus it (Tab) and use ←/→, Home/End
 * to resize; double-click the edge to reset to 320px. The content scrolls; the footer stays.
 */
export const Default: Story = {
  args: {
    actions: <Badge variant="neutral">Mock</Badge>,
    footer: (
      <form style={{ display: 'flex', gap: 'var(--space-8)', alignItems: 'flex-end' }} onSubmit={(e) => e.preventDefault()}>
        <TextField label="Ask about the rates" hideLabel placeholder="Ask about a currency" />
        <Button type="submit" size="sm">Send</Button>
      </form>
    ),
  },
};

/** Starts collapsed: a slim rail with one button to open the panel. */
export const Collapsed: Story = { args: { defaultOpen: false } };

// Interaction tests: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const CollapseTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse Assistant' }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
    const reopen = canvas.getByRole('button', { name: 'Open Assistant' });
    await expect(reopen).toHaveAttribute('aria-expanded', 'false');
    // The pressed button unmounts; focus moves to the one that replaces it instead of getting lost.
    await expect(reopen).toHaveFocus();
    await userEvent.click(reopen);
    const collapse = canvas.getByRole('button', { name: 'Collapse Assistant' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await expect(collapse).toHaveFocus();
  },
};

export const ResizeKeyboardTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole('separator', { name: 'Resize Assistant' });
    await expect(handle).toHaveAttribute('aria-valuenow', '320');
    handle.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(handle).toHaveAttribute('aria-valuenow', '336');
    await userEvent.keyboard('{End}');
    await expect(handle).toHaveAttribute('aria-valuenow', '480');
    await userEvent.keyboard('{Home}');
    await expect(handle).toHaveAttribute('aria-valuenow', '240');
  },
};
