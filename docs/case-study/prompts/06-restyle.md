Restyle the design system to a darker, sharper "fintech terminal" look. Use the attached image only for style direction; don't copy its content, names or layout. Change tokens and components; the dashboard picks the look up from them.

Step 0: Make sure the dark mode work is finished: localhost:5173 loads with no errors, `npm run tokens` and `npx tsc -b` pass. Commit, then create branch `ds-restyle`. Save "before" screenshots of the dashboard (4 combos, 1440x900) in docs/screenshots/.

Step 1: Foundations (hand token files only, never tokens/figma/; every token gets a $description)
- Font: install @fontsource-variable/inter, import it once in the app entry and in .storybook/preview. font.family.sans = "Inter Variable", system-ui, sans-serif.
- Type scale: add font.size.11, 13 and 40 (keep the existing sizes and 32). Add font.letter-spacing.tight = -0.02em (numbers and headings 24px and up) and font.letter-spacing.normal = 0.
- Every displayed number uses font-variant-numeric: tabular-nums.
- Radius: add primitive radius.12 and semantic radius.card: Brand A {radius.12}, Brand B {radius.4}. Card uses it.
- New primitives: color.neutral.950 = #0a0a0a, color.alpha.white-6 = #ffffff0f, color.alpha.white-10 = #ffffff1a.
- Dark theme:
  - surface.page {neutral.950}, surface.default {neutral.900}, surface.subtle {neutral.950}
  - new surface.raised: dark {neutral.800}, light {neutral.0}. For tooltips, popovers, active nav item, selected segment.
  - border.subtle {alpha.white-6} for card outlines and dividers. border.default stays {neutral.500}: inputs need 3:1.
  - shadow.raised = 0 0 0 1px with {alpha.white-6} (hairline ring instead of a shadow). Light keeps its soft shadow.
  - text.subtle stays {neutral.400} (7:1). Don't go dimmer, even where the reference does.
- Charts: area fills are a vertical SVG gradient from dataviz.primary at 24% opacity to 0%. Document it under "Data colors".
- Update the Foundations docs (Colors, Typography, Spacing and sizes) so the MCP docs show all of this.

Step 2: Components (JSDoc, one Default story with controls, a11y clean in all 4 combos, exported from 'ds-playground')
- Icons: add lucide-react. Rule: size 16, strokeWidth 1.75, color currentColor, aria-hidden when next to a text label. Add a Foundations/Icons page and the rule to CLAUDE.md.
- Button: optional `icon` (leading) and `iconOnly` (then aria-label is required).
- Tabs: `variant?: 'line' | 'segmented'` (default 'line'). Segmented = small pill group on a surface.subtle track; selected item surface.raised + text.default; others text.subtle; font.size.13.
- New Stat: `label`, `value` (preformatted string), `unit?` (smaller, text.subtle), `change?: { value: string; direction: 'up' | 'down' | 'flat' }` (change.up/down with ▲/▼), `size?: 'md' | 'lg'` (lg = font.size.40, letter-spacing tight), `chart?: ReactNode` slot for a sparkline.
- New SideNav: `items: { value, label, icon, badge? }[]`, `value`, `onChange`, `header?` and `footer?` slots, `collapsed?` (icons only). Items 32px high, font.size.13, text.subtle; active item surface.raised + text.default + aria-current="page".
- Card: radius.card, border.subtle outline in dark, compact title (font.size.14, semibold), optional `actions` slot top-right.

Step 3: Apply to the market dashboard. Layout: SideNav on the left (Overview, Rates, Converter, Alerts, Settings), a slim top bar (page title, data status, search field), then the content grid. KPIs use Stat. The history chart uses Tabs variant="segmented" for 30D / 90D / 1Y and the gradient area fill. Keep everything from the earlier redesign. No glows, glass or decorative gradients.

Step 4: Screenshot all 4 combos at 1440x900 next to the "before" ones. Compare with the reference for hierarchy, density and contrast, fix, up to 3 rounds. Run `npm run lint`, `npx tsc -b` and the a11y check. Commit, push `ds-restyle`, and open a PR to main (if `gh` isn't installed, just push and give me the compare link). Then give me a short list of what changed.
