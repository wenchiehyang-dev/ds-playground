# DS Playground: rules for AI

A made-up two-brand design system (Brand A, Brand B). Tokens come from Figma variables;
components live in `src/components` and are documented in Storybook.

## Building screens (prototypes)

1. **Read the docs first.** Storybook must be running (`npm run storybook`). Use the Storybook MCP
   server: call `docs-list` once, then `docs-show` for every component you plan to use.
2. **Use only design system components**, imported from `'ds-playground'`:
   `import { Button, TextField } from 'ds-playground';`
   Never re-create a button, input, checkbox, tabs, card or badge, and never use raw `<button>`
   or `<input>` for something a component covers.
3. **Use only documented props.** If a prop is not in the docs, it does not exist.
4. **Tokens only.** Screen CSS (a CSS Module next to the screen) is for layout: flex/grid, gap,
   padding, max-width. Values must be CSS variables: `var(--space-*)`, `var(--color-*)`,
   `var(--font-*)`, `var(--size-*)`. No hex, rgb, named colors, px or rem (0 is fine).
   Prefer semantic colors (`--color-text-subtle`) over the raw palette (`--color-blue-600`).
5. **If no component fits, stop.** Do not build a stand-in. Reply with
   `Missing component: <name>, needed for <purpose>` and ask how to proceed.
6. **Where screens go:** `src/prototypes/<ScreenName>/` with `<ScreenName>.tsx`,
   `<ScreenName>.module.css` and `<ScreenName>.stories.tsx`. Story title `Prototypes/<Screen name>`,
   `tags: ['!autodocs', '!manifest']`, `parameters: { layout: 'fullscreen' }`.
   Follow `src/prototypes/ExampleSignIn` as the pattern.
7. **Both brands must work.** Never hard-code a brand color; the toolbar switches brands.
8. **When done,** call `stories-preview` and include the preview link in your reply.
9. Don't change `src/components`, `tokens/` or `.storybook/` unless asked.

## Project commands

- `npm run storybook`: Storybook on http://localhost:6006 (also serves the MCP server at `/mcp`)
- `npm run tokens`: rebuild CSS from `tokens/` after a Figma export
- `npm run lint`, `npx tsc -b`: checks to run before finishing
