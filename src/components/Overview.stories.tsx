import type { Meta, StoryObj } from '@storybook/react-vite';
import { Download, Search } from 'lucide-react';
import { Badge, Button, Card, Checkbox, Delta, Heading, Select, Stat, Table, Tabs, TextField } from './index';

// All components, Brand A and Brand B side by side, for design QA.
function AllComponents() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
      <Heading>Page title</Heading>
      <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button size="sm">Small</Button>
        <Button variant="secondary" icon={Download}>Export</Button>
        <Button variant="secondary" icon={Search} iconOnly aria-label="Search" />
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
        <Badge>Draft</Badge>
        <Badge variant="brand">New</Badge>
        <Badge variant="danger">Failed</Badge>
      </div>
      <TextField label="Email" helperText="We only use this for login." />
      <TextField label="Email" defaultValue="name@" error="Enter a full email address." />
      <Checkbox label="Email me about price alerts" defaultChecked />
      <Tabs
        aria-label="Account settings"
        items={[
          { value: 'profile', label: 'Profile', content: 'Name, email and photo.' },
          { value: 'alerts', label: 'Alerts', content: 'Price and news alerts.' },
        ]}
      />
      <div style={{ display: 'flex', gap: 'var(--space-16)' }}>
        <Delta value={0.42} />
        <Delta value={-0.0021} format="number" />
        <Delta value={0} />
      </div>
      <Select label="Currency" options={[{ value: 'EUR', label: 'EUR · Euro' }, { value: 'USD', label: 'USD · US Dollar' }]} />
      <Table
        caption="Rates"
        getRowKey={(r) => r.code}
        rows={[{ code: 'USD', rate: 1.0969, change: 0.12 }, { code: 'CHF', rate: 0.9312, change: -0.42 }]}
        columns={[
          { key: 'code', header: 'Currency', render: (r) => r.code, sortValue: (r) => r.code },
          { key: 'rate', header: 'Rate', align: 'end', render: (r) => r.rate.toFixed(4), sortValue: (r) => r.rate },
          { key: 'change', header: '1D', align: 'end', render: (r) => <Delta value={r.change} /> },
        ]}
      />
      <Tabs
        size="sm"
        aria-label="Range"
        items={[
          { value: '30', label: '30 days', content: 'Small tabs.' },
          { value: '90', label: '90 days', content: '90 days.' },
        ]}
      />
      <Tabs
        variant="segmented"
        aria-label="Range"
        items={[
          { value: '30', label: '30D', content: 'Segmented tabs.' },
          { value: '90', label: '90D', content: '90 days.' },
          { value: '1y', label: '1Y', content: '1 year.' },
        ]}
      />
      <Card density="compact" elevation="raised">
        <Stat size="lg" label="EUR/USD" value="1.0957" change={{ value: '0.0018 (−0.16%)', direction: 'down' }} />
      </Card>
      <Card title="Compact card" density="compact">Dashboard widget density.</Card>
      <Card title="Watchlist" footer={<Button size="sm">Add instrument</Button>}>
        Track up to 20 instruments.
      </Card>
    </div>
  );
}

const meta = {
  title: 'Overview/Both brands',
  tags: ['!autodocs', '!manifest'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;

export const SideBySide: StoryObj = {
  // Each column sets its own data-brand, so it also needs data-theme: dark tokens only apply
  // when both attributes sit on the same element.
  render: (_, { globals }) => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-32)' }}>
      {(['a', 'b'] as const).map((brand) => (
        <div key={brand} data-brand={brand} data-theme={globals.theme} style={{ padding: 'var(--space-24)', background: 'var(--color-surface-default)' }}>
          <h2 style={{ marginTop: 0, color: 'var(--color-text-default)' }}>Brand {brand.toUpperCase()}</h2>
          <AllComponents />
        </div>
      ))}
    </div>
  ),
};
