import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowLeftRight, LayoutDashboard, Search, Settings, Table2 } from 'lucide-react';
import { Badge } from '../Badge/Badge';
import { Breadcrumb } from '../Breadcrumb/Breadcrumb';
import { Card } from '../Card/Card';
import { SideNav } from '../SideNav/SideNav';
import { SidePanel } from '../SidePanel/SidePanel';
import { TextField } from '../TextField/TextField';
import { WidgetGrid } from '../WidgetGrid/WidgetGrid';
import { AppShell } from './AppShell';

const Widget = ({ title }: { title: string }) => (
  <Card title={title} elevation="raised" density="compact" fullWidth>
    Widget content
  </Card>
);

const nav = (
  <SideNav
    collapsible
    value="overview"
    onChange={() => {}}
    header="Product name"
    items={[
      { value: 'overview', label: 'Overview', icon: LayoutDashboard },
      { value: 'rates', label: 'Rates', icon: Table2 },
      { value: 'converter', label: 'Converter', icon: ArrowLeftRight },
      { value: 'settings', label: 'Settings', icon: Settings },
    ]}
  />
);

const header = (
  <AppShell.Header
    title="Overview"
    meta="ECB reference rates · Base EUR · as of 3 Dec 2026"
    actions={<TextField label="Search currencies" hideLabel icon={Search} type="search" placeholder="Search currencies" />}
  />
);

const panel = (
  <SidePanel title="Assistant" actions={<Badge variant="neutral">Mock</Badge>}>
    <p>Supporting content: a chat, details, filters.</p>
  </SidePanel>
);

const grids = (
  <>
    <WidgetGrid>
      {['EUR/USD', 'EUR/GBP', 'EUR/CHF', 'EUR/JPY'].map((pair) => (
        <WidgetGrid.Item key={pair} span={3}>
          <Widget title={pair} />
        </WidgetGrid.Item>
      ))}
    </WidgetGrid>
    <WidgetGrid fill>
      <WidgetGrid.Item span={8}>
        <Widget title="EUR/USD chart" />
      </WidgetGrid.Item>
      <WidgetGrid.Item span={4}>
        <Widget title="Converter" />
      </WidgetGrid.Item>
    </WidgetGrid>
  </>
);

const meta = {
  title: 'Components/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: { nav, header, panel, children: grids, 'data-density': 'compact' } as never,
  argTypes: {
    nav: { control: false, description: 'Left navigation: a SideNav.' },
    header: { control: false, description: 'Top bar: an AppShell.Header (title, meta, actions).' },
    panel: { control: false, description: 'Right panel, full height: a SidePanel.' },
    children: { control: false, description: 'Main area: one or more WidgetGrids; the last one with fill.' },
  },
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The frame every dashboard starts from: SideNav left, header on top, WidgetGrids in the main area, SidePanel
 * right. Only the main area and the panel scroll. Collapse or resize the panel and the grid reflows.
 */
export const Default: Story = {};

/** Header and main area only: no navigation, no panel. */
export const HeaderOnly: Story = { args: { nav: undefined, panel: undefined } };

/**
 * A page under a parent page: `breadcrumb` puts a `Breadcrumb` of its parents above the title (Markets ›, then the
 * title Euro FX rates). The parent page itself (Markets) has no breadcrumb.
 */
export const WithBreadcrumb: Story = {
  args: {
    frame: 'flat',
    header: (
      <AppShell.Header
        title="Euro FX rates"
        size="md"
        breadcrumb={
          <Breadcrumb
            items={[{ label: 'Markets', value: 'markets' }]}
            endsAtCurrent={false}
            onNavigate={() => {}}
          />
        }
      />
    ),
  } as never,
};
