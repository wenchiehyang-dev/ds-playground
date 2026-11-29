Move prototypes out of Storybook into the Vite app. Storybook should only document the design system.

1. Turn the Vite app (npm run dev, localhost:5173) into a prototype viewer:
   - Replace the Vite template in App.tsx, App.css and index.css
   - Import src/tokens/index.css in main.tsx
   - A slim top bar: a prototype picker and a Brand A / Brand B toggle (sets data-brand on <html>)
   - Each prototype has its own URL (a hash URL like #/market-dashboard is fine; no router library unless needed)
   - Register prototypes in src/prototypes/index.ts
2. Move every prototype in src/prototypes (ExampleSignIn and any others) into the viewer and delete their .stories.tsx files. Remove "Prototypes" from the Storybook sidebar order.
3. Update CLAUDE.md: where screens go, how to register them, and that the final reply gives the localhost:5173 URL. Keep using the Storybook MCP docs tools to read components, and keep using stories-preview only when a design system component changes.
4. Update docs/ai-prototyping.md to match.

Show me the plan first, then wait for my OK.
