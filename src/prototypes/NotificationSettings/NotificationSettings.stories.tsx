import type { Meta, StoryObj } from '@storybook/react-vite';
import { NotificationSettings } from './NotificationSettings';

const meta = {
  title: 'Prototypes/Notification settings',
  component: NotificationSettings,
  tags: ['!autodocs', '!manifest'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof NotificationSettings>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
