import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './Heading';

const meta = {
  title: 'Components/Heading',
  component: Heading,
  args: { children: 'Market data', level: 1 },
  argTypes: {
    children: { control: 'text', description: 'Heading text.' },
    level: { control: 'inline-radio', options: [1, 2] },
  },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls for text and level. One `level={1}` per screen. */
export const Default: Story = {};
