Add dark mode to the design system as a second theme axis (brand × light/dark), then make the market dashboard default to dark.

Rules
- Dark mode is token-only. Components keep using semantic tokens; no component checks the theme in code.
- `data-theme="light|dark"` sits on the same element as `data-brand`. Dark overrides use the selectors `[data-brand][data-theme="dark"]` (shared) and `[data-brand="a"][data-theme="dark"]` / `[data-brand="b"][data-theme="dark"]` (brand-specific), so they beat the light values. Set `color-scheme: dark` there too, so native selects, checkboxes and scrollbars turn dark.
- Don't edit tokens/figma/. Put dark values in new hand files (tokens/hand/theme-dark.tokens.json, theme-dark-brand-a.tokens.json, theme-dark-brand-b.tokens.json), build them to src/tokens/ via style-dictionary.config.js, import them in src/tokens/index.css. Every token gets a $description.
- New primitives (hand-added, move to Figma later): color.red.400 = #f87171, color.green.400 = #4ade80.

Two new semantic tokens, because one token can't do both jobs in dark:
- color.text.danger: error text. Light {color.red.600}, dark {color.red.400}. TextField error text uses it; status.danger stays for backgrounds and borders.
- color.border.focus: focus rings, selected tab underline, secondary button hover border. Light A {color.blue.600} / B {color.violet.600}; dark A {color.blue.400} / B {color.violet.400}. Update Button, Checkbox, Tabs and TextField to use it.

Dark values (light values stay as they are):
- surface.page {neutral.900}, surface.default {neutral.800}, surface.subtle {neutral.900}
- text.default {neutral.100}, text.subtle {neutral.400}, text.on-action {neutral.0}
- border.default {neutral.500} (inputs need 3:1), border.subtle {neutral.700}
- change.up {green.400}, change.down {red.400}
- dataviz.grid {neutral.700}, dataviz.muted {neutral.500}
- Brand A: dataviz.primary {blue.400}, dataviz.primary-area {blue.900}, surface.accent {blue.900}
- Brand B: dataviz.primary {violet.400}, dataviz.primary-area {violet.900}, surface.accent {violet.900}
- action.primary / hover / pressed and status.danger keep their light values (white text on them passes in both themes).
- shadow.raised in dark: 0 1px 3px rgba(0,0,0,0.5). Depth comes mainly from surface.page vs surface.default.

Storybook: add a "Theme" toolbar global next to Brand (light by default), set data-theme in the decorator, and make the canvas background fill fully so there are no white edges. Add a dark column to Foundations/Colors. Run the a11y addon on every component story in all 4 combos (A/B × light/dark) and fix violations.

Viewer and dashboard: add a Theme select next to Brand in the viewer toolbar, default dark for the Market dashboard. Put data-brand and data-theme on <html> so the whole page, including the body background, switches.

Update CLAUDE.md rule 7 to "All four combos (Brand A/B × light/dark) must work" and docs/ai-prototyping.md.

Finish: dashboard screenshots in all 4 combos at 1440x900 in docs/screenshots/, `npm run lint`, `npx tsc -b`, commit, then give me a short list of what changed and any contrast problem you couldn't fix.
