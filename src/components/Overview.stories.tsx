import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Card, Checkbox, Tabs, TextField } from './index';

// All six components, Brand A and Brand B side by side, for design QA.
function AllComponents() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-8)', flexWrap: 'wrap' }}>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="danger">Danger</Button>
        <Button size="sm">Small</Button>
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
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-32)' }}>
      {(['a', 'b'] as const).map((brand) => (
        <div key={brand} data-brand={brand} style={{ padding: 'var(--space-24)', background: 'var(--color-surface-default)' }}>
          <h2 style={{ marginTop: 0 }}>Brand {brand.toUpperCase()}</h2>
          <AllComponents />
        </div>
      ))}
    </div>
  ),
};
