import type { Preview } from '@storybook/react-vite';
import '../src/tokens/index.css';

const preview: Preview = {
  // Every component gets an auto-generated Docs page (props table + all stories).
  tags: ['autodocs'],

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
        }}
      >
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: {
      expanded: true, // show prop descriptions next to each control
      sort: 'requiredFirst',
      exclude: ['className', 'style', 'id'],
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    // Accessibility violations fail the story's test, not just show a warning.
    a11y: { test: 'error' },
    options: {
      storySort: { order: ['Introduction', 'Foundations', ['Colors', 'Typography', 'Spacing and sizes'], 'Components', 'Prototypes', 'Overview'] },
    },
  },
};

export default preview;
