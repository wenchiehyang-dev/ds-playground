import type { Meta, StoryObj } from '@storybook/react-vite';
import { Flag } from './Flag';

const meta = {
  title: 'Components/Flag',
  component: Flag,
  parameters: { layout: 'centered' },
  args: { country: 'FR', label: 'France' },
  argTypes: {
    country: { control: 'inline-radio', options: ['DE', 'FR', 'IT', 'BE', 'ES', 'EU', 'US', 'GB', 'CH', 'JP', 'DK'] },
    label: { control: 'text', description: 'Accessible name. Leave out when the country name is written next to the flag.' },
  },
} satisfies Meta<typeof Flag>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Use the controls to try every country. */
export const Default: Story = {};

/** All flags. Next to a written country name they are decorative (no `label`). */
export const All: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {(['DE', 'FR', 'IT', 'BE', 'ES', 'EU', 'US', 'GB', 'CH', 'JP', 'DK'] as const).map((c) => (
        <Flag key={c} country={c} label={c} />
      ))}
    </div>
  ),
};
