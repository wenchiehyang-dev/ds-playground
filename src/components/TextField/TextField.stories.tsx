import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { TextField } from './TextField';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Email', placeholder: 'name@example.com', onChange: fn() },
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Email'), 'wen');
    await expect(args.onChange).toHaveBeenCalled();
  },
};
export const WithHelperText: Story = { args: { helperText: 'We only use this for login.' } };
export const WithError: Story = {
  args: { defaultValue: 'name@', error: 'Enter a full email address.' },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Email');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter a full email address.');
  },
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'name@example.com' } };
/** In a wide container the field stops at `--size-field-max-width` (400px). */
export const MaxWidth: Story = {
  parameters: { layout: 'fullscreen' },
  args: { helperText: 'This container is full width; the field stops at 400px.' },
};
