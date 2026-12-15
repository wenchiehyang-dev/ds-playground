import type { Preview } from '@storybook/react-vite';
import '@fontsource-variable/inter';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/roboto-mono';
import '../src/tokens/index.css';
import './preview.css';

const preview: Preview = {
  // Every component gets an auto-generated Docs page (props table + all stories).
  tags: ['autodocs'],

  // Brand and theme switchers in the toolbar. Two independent axes: data-brand="a|b" and
  // data-theme="light|dark" go on <html> (so the whole canvas, edges included, follows) and on
  // the story wrapper (so docs pages that render stories inline follow too).
  globalTypes: {
    brand: {
      description: 'Brand',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'a', title: 'Evenrate (A)' },
          { value: 'b', title: 'Northcurve (B)' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'glow', title: 'Glow' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { brand: 'a', theme: 'light' },
  decorators: [
    (Story, context) => {
      const { brand, theme } = context.globals;
      document.documentElement.dataset.brand = brand;
      document.documentElement.dataset.theme = theme;
      return (
        <div
          data-brand={brand}
          data-theme={theme}
          style={{
            fontFamily: 'var(--font-family-sans)',
            color: 'var(--color-text-default)',
            background: 'var(--color-surface-default)',
          }}
        >
          <Story />
        </div>
      );
    },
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
      storySort: {
        order: ['Introduction', 'Foundations', ['Colors', 'Typography', 'Spacing and sizes', 'Icons'], 'Components', 'Overview'],
      },
    },
  },
};

export default preview;
