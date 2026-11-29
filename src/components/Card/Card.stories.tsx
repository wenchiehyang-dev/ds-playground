import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { title: 'Watchlist', children: 'Track up to 20 instruments and get alerts when prices move.', fullWidth: false, elevation: 'outline', density: 'default' },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text', description: 'Card content.' },
    footer: { control: false },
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
 * Switch `density` to compact for dashboards: 12/16 padding, 16px title, 14px body.
 * Switch `elevation` to raised for cards on `--color-surface-page`.
 */
export const Default: Story = {};

/** Actions go in the footer, right-aligned, primary last. */
export const WithActions: Story = {
  args: {
    footer: (
      <>
        <Button variant="secondary" size="sm">Edit</Button>
        <Button size="sm">Add instrument</Button>
      </>
    ),
  },
};
