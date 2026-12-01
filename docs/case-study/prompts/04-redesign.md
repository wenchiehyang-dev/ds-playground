The market dashboard looks flat and barebone. Fix it in three steps.
Step 0: Commit the current state on branch `market-dashboard`. If you have Playwright MCP, save "before" screenshots of both brands at 1440x900 in docs/screenshots/.

Step 1: Extend the design system (I'm asking for this, so rule 9 doesn't apply).
Don't edit tokens/figma/ (Figma export). Put new tokens in hand files and wire them into style-dictionary.config.js so `npm run tokens` outputs them. Every token gets a $description.
- tokens/hand/extra.tokens.json (built to :root, shared by both brands):
  - color.green.100 = #dcfce7, color.green.700 = #15803d (primitives, "hand-added, move to Figma later")
  - color.surface.page = {color.neutral.100}: page background behind cards
  - color.surface.subtle = {color.neutral.100}: fills inside a card (table header, row hover)
  - color.border.subtle = {color.neutral.200}: dividers inside a card, table rows
  - color.change.up = {color.green.700}, color.change.down = {color.red.600}: price change values only, always with ▲/▼ or +/−
  - color.dataviz.grid = {color.neutral.200}: gridlines; color.dataviz.muted = {color.neutral.400}: secondary series
  - shadow.raised = 0 1px 2px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.10): cards on surface.page
  - font.size.32: page title and hero numbers
- Brand-specific (Brand A in new tokens/hand/semantic-brand-a-extra.tokens.json, Brand B added to tokens/hand/semantic-brand-b.tokens.json):
  - color.dataviz.primary = A {color.blue.600} / B {color.violet.600}: main series of a chart, one per chart
  - color.dataviz.primary-area = A {color.blue.100} / B {color.violet.100}: area fill under the main series
  - color.surface.accent = A {color.blue.100} / B {color.violet.100}: selected row, active nav item, the user's own chat messages
- Document them in src/docs/Colors.mdx (new sections "Surfaces and elevation", "Data colors") and font.size.32 in Typography.mdx, so the MCP docs show them.
- Card: add `elevation?: 'outline' | 'raised'` (default 'outline'; raised = shadow.raised, no border) and `fullWidth?: boolean` (removes max-width). JSDoc + controls in the Default story.
- Find every hard-coded color in the dashboard (e.g. the current green). Tell me file and line, and log it in LEARNINGS.md under "Rule violations".

Step 2: Redesign the dashboard, in this order of impact:
1. Depth: page on surface.page; every widget is Card elevation="raised" fullWidth.
2. App chrome: the viewer controls (Prototype/State/Brand) become a slim toolbar above the app, visually separate from it. The app gets its own header: product name, nav (Overview, Rates, Converter; Overview active with surface.accent) and a status line "ECB reference rates · updated once per working day ~16:00 CET · last update Fri 27 Nov".
3. KPI row: 4 equal cards. Pair, rate in font.size.32, one change line like "▼ 0.0018 (−0.16%)" with a single arrow, and a 30-day sparkline in dataviz.primary. Show "vs. Thu 26 Nov" once in the page subtitle only.
4. Main chart: line in dataviz.primary with a dataviz.primary-area fill, 4–5 full-width gridlines in dataviz.grid with y labels, month ticks on x, hover crosshair + tooltip (date, rate).
5. Remove the separate 30-day trend widget. Add a "30D" sparkline column to the table, colored by direction (change.up/change.down). Table: border.subtle row dividers, surface.subtle header, sort icon after the label and only on the sorted column or on hover, tabular numbers.
6. In the space this frees under the converter: "Biggest movers (30D)", top 3 up and top 3 down, each with pair, rate and change.
7. Converter: currency codes only in the selects so nothing truncates; align the swap button with the selects.
8. Chat: assistant messages without a box (plain text on the panel), user messages in surface.accent bubbles, messages stacked from the bottom above the input, 3 suggested-question chips above the input when the conversation is short.
No decoration: no gradients, illustrations or icons as filler. Richness comes from layers and data.

Step 3: Screenshot both brands at 1440x900, compare against the list above, fix, repeat up to 3 rounds. Save "after" screenshots next to the "before" ones. Run `npm run lint` and `npx tsc -b`, commit, and give me a short list of what changed and any missing components.
