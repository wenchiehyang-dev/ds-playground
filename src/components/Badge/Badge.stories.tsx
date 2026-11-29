import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  args: { children: 'Draft', variant: 'neutral' },
  argTypes: {
    children: { control: 'text', description: 'Badge text. 1-2 words.' },
    variant: { control: 'inline-radio', options: ['neutral', 'brand', 'danger'] },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls to try every variant. */
export const Default: Story = {};
