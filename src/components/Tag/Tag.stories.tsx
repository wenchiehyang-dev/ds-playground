import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag } from './Tag';
import { SymbolLogo } from '../SymbolLogo/SymbolLogo';

const meta = {
  title: 'Components/Tag',
  component: Tag,
  parameters: { layout: 'centered' },
  args: { children: 'ASML' },
  argTypes: {
    children: { control: 'text', description: 'The identifier: a ticker, a pair or a contract code.' },
    category: { control: 'inline-radio', options: [undefined, 1, 2, 3, 4, 5] },
  },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A ticker in Data XS (Roboto Mono) on a subtle background, no border. Corners follow `--radius-control` per brand. */
export const Default: Story = {};

/**
 * One per asset class, each tinted with its categorical color (`category`): the same number as the kind's part in
 * `RingChart`, so a ticker's tint matches its slice. Stocks 1, futures 2, forex 3, indices 4, crypto 5.
 */
export const Identifiers: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
      {([['ASML', 1], ['FESX H7', 2], ['EUR/USD', 3], ['SX5E', 4], ['BTC/EUR', 5]] as const).map(([id, category]) => (
        <Tag key={id} category={category}>{id}</Tag>
      ))}
      <Tag>NEUTRAL</Tag>
    </div>
  ),
};

/** In a list row: a `SymbolLogo` first, then the tag, then the name in running text. */
export const WithLogo: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-8)' }}>
      <SymbolLogo symbol="ASML" />
      <Tag category={1}>ASML</Tag>
      <span>ASML Holding</span>
    </div>
  ),
};
