import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextField } from './TextField';

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Email', placeholder: 'name@example.com' },
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHelperText: Story = { args: { helperText: 'We only use this for login.' } };
export const WithError: Story = { args: { defaultValue: 'name@', error: 'Enter a full email address.' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'name@example.com' } };
