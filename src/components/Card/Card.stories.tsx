import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Button } from '../Button/Button';
import { Badge } from '../Badge/Badge';
import { EllipsisVertical, MoreHorizontal, Sparkles } from 'lucide-react';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Watchlist', children: 'Track up to 20 instruments and get alerts when prices move.', fullWidth: false, elevation: 'outline', density: 'default' },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text', description: 'Card content.' },
    footer: { control: false },
    actions: { control: false, description: 'Slot top-right, next to the title.' },
    icon: { control: false, description: 'A lucide icon before the title.' },
    elevation: { control: 'inline-radio', options: ['outline', 'raised'], description: 'raised: shadow, no border. For cards on surface/page.' },
    density: { control: 'inline-radio', options: ['default', 'compact'], description: 'compact: dashboards and dense screens.' },
    fullWidth: { control: 'boolean', description: 'Fill the container instead of stopping at 480px.' },
  },
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Use the controls for title and content.
 * The card fills its container up to `--size-card-max-width` (480px). Turn on `fullWidth` to drop the limit.
 * Switch `density` to compact for dashboards: 12/16 padding, 14px semibold title, 14px body.
 * Switch `elevation` to raised for cards on `--color-surface-page`.
 * Corners follow `--radius-card` per brand (switch Brand in the toolbar).
 */
export const Default: Story = {};

/** Actions go in the footer, right-aligned, primary last. Small header actions go in `actions`, top-right. */
export const WithActions: Story = {
  args: {
    actions: <Button variant="secondary" size="sm" icon={MoreHorizontal} iconOnly aria-label="More options" />,
    footer: (
      <>
        <Button variant="secondary" size="sm">Edit</Button>
        <Button size="sm">Add instrument</Button>
      </>
    ),
  },
};

/**
 * A widget header as in the Watchlist: an `icon` before the title, a `Badge` inside the title (it sits after the
 * text), and a ghost icon-only "More actions" button in `actions`.
 */
export const WithIconBadgeAndMenu: Story = {
  args: {
    title: (
      <>
        AI summary <Badge variant="neutral">Beta</Badge>
      </>
    ),
    icon: Sparkles,
    children: '9 of 19 symbols rose. Bitcoin (+2.82%) and ASML Holding (+2.42%) led.',
    actions: <Button variant="ghost" size="sm" icon={EllipsisVertical} iconOnly aria-label="AI summary: more actions" />,
  },
};
