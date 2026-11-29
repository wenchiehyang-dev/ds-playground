import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import { ArrowLeftRight, Bell, LayoutDashboard, Settings, Table2 } from 'lucide-react';
import { SideNav } from './SideNav';

const meta = {
  title: 'Components/SideNav',
  component: SideNav,
  parameters: { layout: 'fullscreen' },
  args: {
    value: 'overview',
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
  },
  argTypes: {
    value: { control: 'inline-radio', options: ['overview', 'rates', 'converter', 'alerts', 'settings'] },
    collapsed: { control: 'boolean', description: 'Icons only; labels become tooltips and screen-reader text.' },
    header: { control: 'text' },
    footer: { control: 'text' },
    items: { control: false },
    onChange: { table: { category: 'Events' } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div style={{ height: '100vh', display: 'flex' }}>
        <SideNav
          {...args}
          onChange={(value) => {
            args.onChange(value);
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof SideNav>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls for the active item, collapsed mode and the header/footer slots. */
export const Default: Story = {};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const SelectTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Rates/ }));
    await expect(args.onChange).toHaveBeenCalledWith('rates');
    await expect(canvas.getByRole('button', { name: /Rates/ })).toHaveAttribute('aria-current', 'page');
  },
};
