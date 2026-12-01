Add a "Screen design guidelines" section to CLAUDE.md, then redesign the market dashboard following it:

- Start from the job: what is the one question this screen answers? The most important number goes top-left and is the largest.
- Hierarchy: max 3 text levels (page title, widget title, labels/values). Everything else is secondary.
- Grid: 12-column grid, one gap value for all widgets, widgets in a row have equal height, edges align.
- Density: dashboards are dense. Small buttons, 14px in tables, widget padding space-12/16, not 24.
- Surfaces: page background differs from widget background, so widgets read as groups.
- Numbers: tabular figures, right-aligned in tables, fixed decimals, explicit +/- sign. Use up/down color ONLY on change values, never on the rate itself.
- Color: brand color only for the primary action and selected state. Charts use neutral plus one accent.
- Charts: minimal axes and gridlines, label lines directly instead of using a legend.
- Every widget has loading, empty and error states.
- Self-check: after building, take screenshots at 1440px in both brands with the Playwright MCP, review them against this list, fix the issues, and repeat up to 3 times. Show me the final screenshots and what you changed each round.

If a guideline needs a token or component that doesn't exist (e.g. a subtle page background, up/down colors, tabular numbers, a heading), list it and ask me before adding it.
