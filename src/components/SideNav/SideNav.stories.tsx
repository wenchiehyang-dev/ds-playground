import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, waitFor } from 'storybook/test';
import { ArrowLeftRight, Bell, LayoutDashboard, Settings, Table2 } from 'lucide-react';
import { SideNav } from './SideNav';

const meta = {
  title: 'Components/SideNav',
  component: SideNav,
  parameters: { layout: 'fullscreen' },
  args: {
    value: 'overview',
    collapsible: true,
    collapsed: false,
    items: [
      { value: 'overview', label: 'Overview', icon: LayoutDashboard },
      { value: 'rates', label: 'Rates', icon: Table2 },
      { value: 'converter', label: 'Converter', icon: ArrowLeftRight },
      { value: 'alerts', label: 'Alerts', icon: Bell, badge: 3 },
      { value: 'settings', label: 'Settings', icon: Settings },
    ],
    header: 'Product name',
    footer: 'Data: example source',
    onChange: fn(),
    onCollapsedChange: fn(),
    onWidthChange: fn(),
  },
  argTypes: {
    value: { control: 'inline-radio', options: ['overview', 'rates', 'converter', 'alerts', 'settings'] },
    collapsible: { control: 'boolean', description: 'Show the collapse button at the top.' },
    collapsed: { control: 'boolean', description: 'Icons only; labels become tooltips and screen-reader text.' },
    resizable: { control: 'boolean', description: 'Resize handle on the right edge (192–320px), like SidePanel.' },
    defaultWidth: { control: 'number', description: 'With resizable: width on first render, in px. Pass back the last width from onWidthChange to keep it across screens.' },
    onWidthChange: { description: 'With resizable: called with the new width in px, or null after a double-click reset.', table: { category: 'Events' } },
    header: { control: 'text' },
    footer: { control: 'text' },
    mark: { control: false, description: 'Icon-sized product mark; collapsed, it replaces the expand icon.' },
    items: { control: false },
    onChange: { table: { category: 'Events' } },
    onCollapsedChange: { table: { category: 'Events' } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div style={{ boxSizing: 'border-box', height: '100vh', display: 'flex', padding: 'var(--space-16)', background: 'var(--color-surface-page)' }}>
        <SideNav
          {...args}
          onChange={(value) => {
            args.onChange(value);
            updateArgs({ value });
          }}
          onCollapsedChange={(collapsed) => {
            args.onCollapsedChange?.(collapsed);
            updateArgs({ collapsed });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof SideNav>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls for the active item, collapsed mode and the header/footer slots. The button at the top collapses it. */
export const Default: Story = {};

/** Icons only, a 48px rail (`--size-rail`): header and footer hide, labels become tooltips and screen-reader text. */
export const Collapsed: Story = { args: { collapsed: true } };

/** With `mark`: the collapsed rail shows the product mark instead of the expand icon; pressing it opens the nav. */
export const CollapsedWithMark: Story = {
  args: {
    collapsed: true,
    mark: (
      <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true">
        <rect x="1" y="4" width="18" height="4.5" rx="1.25" />
        <rect x="1" y="11.5" width="12" height="4.5" rx="1.25" />
      </svg>
    ),
  },
};

/**
 * With `resizable`: drag the right edge, or focus it (Tab) and use ←/→ (16px), Home/End (192/320px);
 * double-click the edge to reset to 224px. Like SidePanel's handle, mirrored. Hidden while collapsed.
 */
export const Resizable: Story = { args: { resizable: true } };

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const SelectTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    // Checks the result in the page and waits for it: the story's updateArgs re-render is async and resets the spy.
    await userEvent.click(canvas.getByRole('button', { name: /Rates/ }));
    await waitFor(() => expect(canvas.getByRole('button', { name: /Rates/ })).toHaveAttribute('aria-current', 'page'));
  },
};

export const CollapseTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse navigation' }));
    const expand = await canvas.findByRole('button', { name: 'Expand navigation' });
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    await expect(expand).toHaveFocus();
    await expect(canvas.queryByText('Product name')).toBeNull();
    await userEvent.click(expand);
    await expect(await canvas.findByRole('button', { name: 'Collapse navigation' })).toHaveAttribute('aria-expanded', 'true');
  },
};

export const ResizeKeyboardTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { resizable: true },
  play: async ({ canvas, userEvent }) => {
    const handle = canvas.getByRole('separator', { name: 'Resize navigation' });
    await expect(handle).toHaveAttribute('aria-valuenow', '224');
    handle.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(handle).toHaveAttribute('aria-valuenow', '240');
    await userEvent.keyboard('{End}');
    await expect(handle).toHaveAttribute('aria-valuenow', '320');
    await userEvent.keyboard('{Home}');
    await expect(handle).toHaveAttribute('aria-valuenow', '192');
  },
};
