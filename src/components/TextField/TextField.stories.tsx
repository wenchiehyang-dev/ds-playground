import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { TextField } from './TextField';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: {
    label: 'Email',
    placeholder: 'name@example.com',
    helperText: '',
    error: '',
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helperText: { control: 'text', description: 'Hint under the field. Hidden while there is an error.' },
    error: { control: 'text', description: 'Type a message to show the error state.' },
    disabled: { control: 'boolean' },
    onChange: { table: { category: 'Events' } },
  },
  // Empty strings from the controls mean "not set".
  render: ({ helperText, error, ...args }) => (
    <TextField {...args} helperText={helperText || undefined} error={error || undefined} />
  ),
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls for helper text, error and disabled.
 * The field fills its container up to `--size-field-max-width` (400px).
 */
export const Default: Story = {};

// Interaction tests: hidden from the sidebar and docs, kept for the test runner.
export const TypingTest: Story = {
  tags: ['!dev', '!autodocs', 'test'],
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Email'), 'wen');
    await expect(args.onChange).toHaveBeenCalled();
  },
};
export const ErrorTest: Story = {
  tags: ['!dev', '!autodocs', 'test'],
  args: { error: 'Enter a full email address.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Email');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter a full email address.');
  },
};
