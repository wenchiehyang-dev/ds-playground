import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './Heading';

const meta = {
  title: 'Components/Heading',
  component: Heading,
  args: { children: 'Market data', level: 1 },
  argTypes: {
    children: { control: 'text', description: 'Heading text.' },
    level: { control: 'inline-radio', options: [1, 2] },
    size: { control: 'inline-radio', options: ['xl', 'lg', 'md', 'sm', 'xs'], description: 'Visual size only, one Display style each (XL 40, L 32, M 24, S 20, XS 16). Default: lg for level 1, md for level 2.' },
  },
} satisfies Meta<typeof Heading>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls for text and level. One `level={1}` per screen. */
export const Default: Story = {};
