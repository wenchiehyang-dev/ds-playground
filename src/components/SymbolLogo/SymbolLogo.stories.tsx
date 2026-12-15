import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Coins, Droplet } from 'lucide-react';
import { SymbolLogo } from './SymbolLogo';
import sapLogo from '../../assets/logos/sap.svg';
import bitcoinLogo from '../../assets/logos/bitcoin.svg';
import ethereumLogo from '../../assets/logos/ethereum.svg';

const meta = {
  title: 'Components/SymbolLogo',
  component: SymbolLogo,
  parameters: { layout: 'centered' },
  args: { symbol: 'ASML', label: 'ASML Holding' },
  argTypes: {
    symbol: { control: 'text' },
    src: { control: 'text', description: "URL of the issuer's logo, on a white plate. Falls back to the monogram if it fails to load." },
    flags: { control: 'object', description: 'One flag (a country or region) or two (a currency pair), e.g. ["EU", "US"].' },
    icon: { control: false, description: 'A lucide icon for instruments with no issuer, e.g. a commodity.' },
    text: { control: 'text', description: 'Up to 2 characters instead of the monogram.' },
    label: { control: 'text', description: 'Accessible name. Leave out when the name is written next to the logo.' },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
} satisfies Meta<typeof SymbolLogo>;
export default meta;
type Story = StoryObj<typeof meta>;

/** With no logo, flag or icon: a monogram of the symbol's first letters in a 24px circle, the same size and ring as `Flag`. */
export const Default: Story = {};

/**
 * One per asset class, in order of preference: the issuer's logo (`src`) on a white plate, a flag for an index or
 * bond future, two flags for a currency pair, an icon for a commodity, and the monogram when there is none.
 */
export const AssetClasses: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-8)' }}>
      <SymbolLogo symbol="SAP" src={sapLogo} label="SAP" />
      <SymbolLogo symbol="ASML" label="ASML Holding" />
      <SymbolLogo symbol="DAX" flags={['DE']} label="DAX" />
      <SymbolLogo symbol="SX5E" flags={['EU']} label="Euro Stoxx 50" />
      <SymbolLogo symbol="EUR/USD" flags={['EU', 'US']} label="Euro / US dollar" />
      <SymbolLogo symbol="USD/JPY" flags={['US', 'JP']} label="US dollar / Japanese yen" />
      <SymbolLogo symbol="BRN" icon={Droplet} label="Brent crude" />
      <SymbolLogo symbol="GC" icon={Coins} label="Gold" />
      <SymbolLogo symbol="BTC/EUR" src={bitcoinLogo} label="Bitcoin" />
      <SymbolLogo symbol="ETH/EUR" src={ethereumLogo} label="Ether" />
    </div>
  ),
};

/** Sizes: md (24px, default) for lists and widget headers, lg (30px) for table rows. Flags and pairs grow with it. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, auto)', alignItems: 'center', gap: 'var(--space-8)' }}>
      {(['md', 'lg'] as const).flatMap((size) => [
        <SymbolLogo key={`${size}-sap`} symbol="SAP" src={sapLogo} label="SAP" size={size} />,
        <SymbolLogo key={`${size}-dax`} symbol="DAX" flags={['DE']} label="DAX" size={size} />,
        <SymbolLogo key={`${size}-eurusd`} symbol="EUR/USD" flags={['EU', 'US']} label="Euro / US dollar" size={size} />,
        <SymbolLogo key={`${size}-gc`} symbol="GC" icon={Coins} label="Gold" size={size} />,
      ])}
    </div>
  ),
};

/** A logo that fails to load falls back to the monogram. */
export const BrokenLogo: Story = { args: { symbol: 'ALV', src: '/missing-logo.svg', label: 'Allianz' } };

// Accessibility test: hidden from the sidebar, docs and the MCP manifest; kept for the test runner.
export const NameTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'ASML Holding' })).toHaveTextContent('AS');
  },
};

// Fallback test: a broken logo shows the monogram. Hidden from the sidebar, docs and the MCP manifest.
export const FallbackTest: Story = {
  tags: ['!dev', '!autodocs', '!manifest'],
  args: { symbol: 'ALV', src: '/missing-logo.svg', label: 'Allianz' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('AL')).toBeInTheDocument();
  },
};
