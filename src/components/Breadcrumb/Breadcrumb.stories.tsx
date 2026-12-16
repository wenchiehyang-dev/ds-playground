import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Breadcrumb } from './Breadcrumb';

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: { layout: 'centered' },
  args: {
    items: [
      { label: 'Markets', value: 'markets' },
      { label: 'Euro FX rates', value: 'fx' },
    ],
    onNavigate: fn(),
  },
} satisfies Meta<typeof Breadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A page under a parent page: the parent is a link (subtle), the current page is plain text (default color) with
 * `aria-current="page"`. Clicking the parent calls `onNavigate` with its `value`.
 */
export const Default: Story = {
  play: async ({ canvas, args, userEvent }) => {
    await expect(canvas.getByText('Euro FX rates')).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('button', { name: 'Markets' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('markets');
  },
};

/** Three levels, with `href`s: the links are real anchors, so a middle click opens them in a new tab. */
export const ThreeLevels: Story = {
  args: {
    items: [
      { label: 'Markets', value: 'markets', href: '#markets' },
      { label: 'Equity indices', value: 'indices', href: '#indices' },
      { label: 'Euro Stoxx 50', value: 'sx5e' },
    ],
  },
  play: async ({ canvas, args, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Equity indices' });
    link.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onNavigate).toHaveBeenCalledWith('indices');
  },
};

/**
 * Parents only (`endsAtCurrent={false}`), for `AppShell.Header`: the page title right under it already names the
 * current page, so the breadcrumb ends in a chevron after the parent.
 */
export const ParentsOnly: Story = {
  args: { items: [{ label: 'Markets', value: 'markets' }], endsAtCurrent: false },
  play: async ({ canvas, args, userEvent }) => {
    await expect(canvas.queryByText('Euro FX rates')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Markets' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('markets');
  },
};
