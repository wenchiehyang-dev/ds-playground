import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../Card/Card';
import { WidgetGrid } from './WidgetGrid';

const Widget = ({ title }: { title: string }) => (
  <Card title={title} elevation="raised" density="compact" fullWidth>
    Widget content
  </Card>
);

const meta = {
  title: 'Components/WidgetGrid',
  component: WidgetGrid,
  parameters: { layout: 'fullscreen' },
  args: { fill: false, children: null },
  argTypes: {
    fill: { control: 'boolean', description: 'Grow to the bottom of the main area; rows share the extra height.' },
    children: { control: false, description: '`WidgetGrid.Item`s, each with a `span` (1–12).' },
  },
  decorators: [
    (Story) => (
      <div data-density="compact" style={{ padding: 16, background: 'var(--color-surface-page)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WidgetGrid>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A KPI row of six 2-column tiles, then a tall table (6 columns) beside a `subgrid` stack (6 columns) of a
 * full-width chart and two 3-column widgets. Every edge sits on one of the 12 column lines, and widgets in a
 * row are the same height.
 */
export const Default: Story = {
  render: (args) => (
    <WidgetGrid {...args}>
      {['EUR/USD', 'EUR/GBP', 'EUR/CHF', 'EUR/JPY', 'EUR/CNY', 'EUR/SEK'].map((pair) => (
        <WidgetGrid.Item key={pair} span={2}>
          <Widget title={pair} />
        </WidgetGrid.Item>
      ))}
      <WidgetGrid.Item span={6}>
        <Widget title="Rates table (tall)" />
      </WidgetGrid.Item>
      <WidgetGrid.Item span={6} subgrid>
        <WidgetGrid.Item span={6}>
          <Widget title="Chart" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3}>
          <Widget title="Movers" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={3}>
          <Widget title="Range" />
        </WidgetGrid.Item>
      </WidgetGrid.Item>
    </WidgetGrid>
  ),
};

/**
 * Two grids stacked in a main area (a flex column with the same gap, as in `AppShell`): a KPI row, then a
 * `fill` grid that grows to the bottom. Its rows share the extra height, so the last widgets end at the bottom edge.
 */
export const Fill: Story = {
  args: { fill: true },
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)', height: 480 }}>
      <WidgetGrid>
        {[1, 2, 3, 4].map((n) => (
          <WidgetGrid.Item key={n} span={3}>
            <Widget title={`KPI ${n}`} />
          </WidgetGrid.Item>
        ))}
      </WidgetGrid>
      <WidgetGrid {...args}>
        <WidgetGrid.Item span={8}>
          <Widget title="Chart" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Widget title="Converter" />
        </WidgetGrid.Item>
      </WidgetGrid>
    </div>
  ),
};

/** Under 720px wide (the grid's own width): 1–3 column items take 6 columns, wider items take all 12. */
export const Narrow: Story = {
  render: (args) => (
    <div style={{ width: 600 }}>
      <WidgetGrid {...args}>
        {[1, 2, 3, 4].map((n) => (
          <WidgetGrid.Item key={n} span={3}>
            <Widget title={`KPI ${n}`} />
          </WidgetGrid.Item>
        ))}
        <WidgetGrid.Item span={8}>
          <Widget title="Chart" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4}>
          <Widget title="Converter" />
        </WidgetGrid.Item>
      </WidgetGrid>
    </div>
  ),
};

/**
 * Medium grid (720–960px wide) with `spanMedium`: a narrow headline stack (4) beside a text widget (8), then a
 * full-width list. Without `spanMedium`, a 4-column item would take all 12 here. At 1920 the same items use `span`.
 */
export const MediumSpans: Story = {
  render: (args) => (
    <div style={{ width: 860 }}>
      <WidgetGrid {...args}>
        <WidgetGrid.Item span={3} spanMedium={4} subgrid>
          <WidgetGrid.Item span={3} spanMedium={4}>
            <Widget title="Headline number" />
          </WidgetGrid.Item>
          <WidgetGrid.Item span={3} spanMedium={4}>
            <Widget title="Breakdown" />
          </WidgetGrid.Item>
        </WidgetGrid.Item>
        <WidgetGrid.Item span={4} spanMedium={8}>
          <Widget title="Summary" />
        </WidgetGrid.Item>
        <WidgetGrid.Item span={5} spanMedium={12}>
          <Widget title="News" />
        </WidgetGrid.Item>
      </WidgetGrid>
    </div>
  ),
};
