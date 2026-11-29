import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Button } from '../Button/Button';
import { Badge } from '../Badge/Badge';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Watchlist', children: 'Track up to 20 instruments and get alerts when prices move.' },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithFooter: Story = {
  args: {
    footer: (
      <>
        <Button variant="secondary" size="sm">Edit</Button>
        <Button size="sm">Add instrument</Button>
      </>
    ),
  },
};
export const WithBadgeInTitle: Story = {
  args: { title: <>Watchlist <Badge variant="brand">New</Badge></> },
};
/** In a wide container the card stops at `--size-card-max-width` (480px). */
export const MaxWidth: Story = {
  parameters: { layout: 'fullscreen' },
  args: { children: 'This container is full width; the card stops at 480px so lines stay readable.' },
};
