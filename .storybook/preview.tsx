import type { Preview } from '@storybook/react-vite';
import '../src/tokens/index.css';

const preview: Preview = {
  // Brand switcher in the toolbar. Every story renders inside [data-brand="a|b"],
  // so the semantic tokens resolve to that brand.
  globalTypes: {
    brand: {
      description: 'Brand',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'a', title: 'Brand A' },
          { value: 'b', title: 'Brand B' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { brand: 'a' },
  decorators: [
    (Story, context) => (
      <div
        data-brand={context.globals.brand}
        style={{
          fontFamily: 'var(--font-family-sans)',
          color: 'var(--color-text-default)',
          background: 'var(--color-surface-default)',
          padding: 'var(--space-16)',
        }}
      >
        <Story />
      </div>
    ),
  ],
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: 'error' },
  },
};

export default preview;
