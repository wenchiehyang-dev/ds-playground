import type { Meta, StoryObj } from '@storybook/react-vite';
import { StackedBar } from './StackedBar';

const meta = {
  title: 'Components/StackedBar',
  component: StackedBar,
  parameters: { layout: 'padded' },
  args: {
    max: 4.41,
    label: 'France 10Y: Bund 3.12% plus spread 1.29%',
    segments: [
      { value: 3.12, tone: 'muted' },
      { value: 1.29, tone: 'primary' },
    ],
  },
} satisfies Meta<typeof StackedBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A bond yield: the Bund part (muted) and the spread over it (primary). */
export const Default: Story = {
  render: (args) => (
    <div style={{ width: 240 }}>
      <StackedBar {...args} />
    </div>
  ),
};

/** Bars in a list share one `max`, so their lengths compare. */
export const List: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, width: 240 }}>
      {[4.41, 4.13, 4.0, 3.66].map((y) => (
        <StackedBar
          key={y}
          max={4.41}
          label={`Yield ${y}%`}
          segments={[
            { value: 3.12, tone: 'muted' },
            { value: y - 3.12, tone: 'primary' },
          ]}
        />
      ))}
    </div>
  ),
};
