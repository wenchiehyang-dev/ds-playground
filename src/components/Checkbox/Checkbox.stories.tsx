import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'centered' },
  args: { label: 'Email me about price alerts', checked: false, disabled: false, onChange: fn() },
  argTypes: {
    label: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    defaultChecked: { table: { disable: true } },
    onChange: { table: { category: 'Events' } },
  },
  // Keeps the "checked" control and the checkbox in sync in both directions.
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Checkbox
        {...args}
        onChange={(event) => {
          args.onChange?.(event);
          updateArgs({ checked: event.target.checked });
        }}
      />
    );
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls for checked and disabled. */
export const Default: Story = {};

// Interaction test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const LabelClickTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Email me about price alerts'));
    await expect(canvas.getByRole('checkbox')).toBeChecked();
  },
};
