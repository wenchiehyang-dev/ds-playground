import type { Meta, StoryObj } from '@storybook/react-vite';
import { ExampleSignIn } from './ExampleSignIn';

const meta = {
  title: 'Prototypes/Example sign-in',
  component: ExampleSignIn,
  // Prototypes are screens, not design system components: keep them out of
  // autodocs and out of the MCP component manifest.
  tags: ['!autodocs', '!manifest'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ExampleSignIn>;
export default meta;

export const Default: StoryObj<typeof meta> = {};
