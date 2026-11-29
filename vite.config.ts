import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // `import { Button } from 'ds-playground'` = the design system components.
      // Storybook's docs (and the MCP server) show this import path, so it has to work.
      'ds-playground': fileURLToPath(new URL('./src/components/index.ts', import.meta.url)),
    },
  },
})
