import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Select } from './Select';

const meta = {
  title: 'Components/Select',
  component: Select,
  args: {
    label: 'Currency',
    options: [
      { value: 'EUR', label: 'EUR · Euro' },
      { value: 'USD', label: 'USD · US Dollar' },
      { value: 'GBP', label: 'GBP · British Pound' },
    ],
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    helperText: { control: 'text', description: 'Hint under the field. Hidden while there is an error.' },
    error: { control: 'text', description: 'Type a message to show the error state.' },
    disabled: { control: 'boolean' },
    onChange: { table: { category: 'Events' } },
  },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls for helper text, error and disabled.
 * Fills its container up to `--size-field-max-width` (400px), like TextField.
 */
export const Default: Story = {};

// Interaction tests: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const ChangeTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ args, canvas, userEvent }) => {
    const select = canvas.getByLabelText('Currency');
    await userEvent.selectOptions(select, 'GBP');
    await expect(select).toHaveValue('GBP');
    await expect(args.onChange).toHaveBeenCalled();
  },
};
