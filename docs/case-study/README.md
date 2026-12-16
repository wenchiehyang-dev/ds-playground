# Case study log: prototyping with AI on my own design system

Raw material for the case study: every prototype version, the prompt that produced it, what the
AI got wrong and what changed. Each version has a git tag, so the code can always be opened again.
The tags are created once with `sh docs/case-study/create-tags.sh` (run it on your own machine:
the cloud session that wrote this log isn't allowed to push tags).

All screenshots in `img/` use the same fixed mock data (a random walk, not real rates), so versions
compare like for like. `03-dashboard-dense-pass-real-data.png` is the one exception: my own
screenshot with live Frankfurter data.

Time per screen and per ask (for the pitch numbers): [time-log.md](time-log.md).

## Timeline

| # | Version | Tag | Date | Prompt | Screenshot |
|---|---------|-----|------|--------|------------|
| 0 | Hand-coded token script (me, before AI wrote the code) | `ds-00-hand-coded-script` | 23–27 Nov | n/a | n/a |
| 0 | Token build, 2 brands | `ds-01-tokens` | 29 Nov | n/a | n/a |
| 0 | 6 components + Storybook | `ds-02-components` | 29 Nov | n/a | n/a |
| 0 | AI setup: CLAUDE.md rules, Storybook MCP | `ds-03-ai-setup` | 29 Nov | n/a | n/a |
| 1 | Notification settings, first AI screen | `proto-01-notification-settings` | 29 Nov | Example in `docs/ai-prototyping.md` | [01](img/01-notification-settings.png) |
| 2 | Market dashboard, first version | `proto-02-dashboard-first` | 29 Nov | [02](prompts/02-dashboard-first-version.md) | [02](img/02-dashboard-first-version.png) |
| 3 | Prototype viewer + dense pass | `proto-03-dense-pass` | 29 Nov | [03a](prompts/03a-prototype-viewer.md), [03b](prompts/03b-screen-design-guidelines.md) | [03](img/03-dashboard-dense-pass.png), [real data](img/03-dashboard-dense-pass-real-data.png) |
| 4 | Redesign: depth, app chrome, data colors | `proto-04-redesign` | 29 Nov | [04](prompts/04-redesign.md) | [04](img/04-dashboard-redesign.png) |
| 5 | Dark mode (brand × light/dark) | `proto-05-dark-mode` | 29 Nov | [05](prompts/05-dark-mode.md) | [05](img/05-dashboard-dark-mode.png) |
| 6 | Restyle: "fintech terminal" look + review fixes | `proto-06-restyle` | 29 Nov | [06](prompts/06-restyle.md) | [dark](img/06-dashboard-restyle-dark.png), [Brand B light](img/06-dashboard-restyle-brand-b-light.png) |
| 7 | Typography: Archivo 80%, Inter Light, Roboto Mono, 17 styles | `ds-04-typography` (after merge) | 1 Dec | n/a (chat previews first, then code) | [07](img/07-dashboard-typography.png), [Brand B dark](img/07-dashboard-typography-brand-b-dark.png) |
| 8 | FX dashboard, compact density on every screen, dark by default (before layout components) | `proto-07-fx-dashboard` (after merge) | 1 + 4 Dec | Not saved yet (1 Dec Mac session) | [FX](img/08-fx-dashboard.png), [market, compact](img/08-market-dashboard-compact.png) |
| 9 | Layout components (AppShell, SidePanel, WidgetGrid); both dashboards moved onto them | `proto-08-layout-components` (after merge) | 4 Dec | [Spec Doc](https://claude.ai/artifact/8sdvER7UJkhSbErrswL2kQ), approved 4 Dec | [FX](img/09-fx-dashboard-layout.png), [market](img/09-market-dashboard-layout.png), [FX 1280×720 scrolled](img/09-fx-dashboard-1280-scrolled.png) |

## Versions

### 0. Design system foundations

- `ds-00-hand-coded-script`: I wrote the token normalize script myself (loops, recursion, `walk()`),
  with hints only: about 3.5 h over three sessions, and I can explain every line.
- 29 Nov: change of plan. AI writes all the code; I describe, review and explain it back.
  The same day the AI built the token pipeline (`ds-01-tokens`), six components with Storybook
  (`ds-02-components`), and the AI setup with rules and the Storybook MCP server (`ds-03-ai-setup`).

### 1. Notification settings: first AI screen

Claude Code read the component docs through the Storybook MCP server and built the screen with
my components only: Tabs, Card, Checkbox, TextField, Button. It worked in both brands first try.

### 2. Market dashboard, first version

Live ECB rates from the Frankfurter API: KPI tiles, history chart, converter, sortable table,
30-day sparklines and a mocked AI chat panel. The AI added the missing components itself (Table,
Select, Delta) and a green "positive" token.

What was wrong:
- It looked like a wireframe. The design system had one surface token for page and cards, no
  shadows and no chart colors, so the AI had nothing else to use.
- It typed the new tokens by hand into `tokens/figma/`, which must only ever hold Figma exports
  (found in version 4).
- The table was wider than its card (the last column is cut off in the screenshot).
- JPY showed 4 decimals (170.3229), though the ECB publishes it with 2.

### 3. Prototype viewer + dense pass

Prototypes moved out of Storybook into their own viewer (`npm run dev`), so Storybook only
documents the design system. Added "Screen design guidelines" to CLAUDE.md (hierarchy, grid,
density, number formatting, color only on data).

My feedback: "it looks really barebone right now". Diagnosis: the layout was right, but half the
flatness came from the thin design system.

### 4. Redesign

New tokens: page vs card surfaces, elevation, up/down change colors, chart colors. New layout:
app header and nav, KPI sparklines, area chart, "Biggest movers", a cleaner chat panel.

The AI found its own rule violation from version 2 (tokens typed into the Figma export), moved
them to hand-written token files, and logged it in `learnings.md`.

New bug, not noticed: the table pushed its card under "Biggest movers". It stayed through
versions 4–6 because the AI never took screenshots of its own output.

### 5. Dark mode

Dark mode is a second theme axis next to brand: 4 combinations from one component set, done
with tokens only. Two tokens had to be split because one value couldn't pass contrast in both
themes: `text/danger` (error text) and `border/focus` (focus rings).

Mid-run error: `theme-dark.css` was imported before the build created it. Re-running
`npm run tokens` fixed it.

### 6. Restyle

Prompted with a dark fintech dashboard shot from Dribbble as style reference only (not in this
repo). Inter font, a tighter type scale, hairline borders, a card radius token, icons, a
segmented Tabs variant, and new Stat and SideNav components.

Review (Claude, with screenshots and axe in all 4 combos) fixed:
- the table overlap from version 4
- the lockfile, so `npm ci` works again
- the chat list semantics
- light-mode "down" red on hovered rows (4.4:1, now red/700)
- JPY decimals

Result: 0 axe violations on 26 stories and the dashboard.

Still open:
- The light-mode input border is 1.48:1, below WCAG's 3:1 (`border/default` in Figma).
- The table scrolls sideways below 1920px.

### 7. Typography

Not a Claude Code prompt: decided in chat with an HTML preview page first, then written into the
system. Display = Archivo at 80% width, 600. Body and Label = Inter Light (300); buttons, tabs and
nav items stay at 500. Data = Roboto Mono Light for every number. 17 styles in 4 groups (Display
XL–XS, Body L–XS, Label L–XS, Data L–XS), each a set of tokens `--typography-<group>-<size>-*`.

Decisions along the way:
- Inter 400 looked too heavy next to the new display font, so 300.
- Roboto Condensed → Archivo. Measured "Market overview" at 32px: Archivo 90% was about 5% wider
  than Roboto Condensed, 80% is narrower, which is what "slightly more condensed" asked for.
- Data L (40px) added so the hero KPI number keeps its size.

### 8. FX dashboard and compact density (before layout components)

Workflow v1, screen 1. Built in a Claude Code session on my Mac on 1 Dec (about 10:00 to 14:07),
finished on 4 Dec in a cloud session (PR #9). New in the design system: LineChart, Sparkline,
Skeleton, StateMessage, and a compact density scale (`data-density="compact"`). On 4 Dec every
screen switched to compact, and the viewer opens in dark.

Review fixes on 4 Dec: widgets now fill the stage height in every state; table sparklines muted
so the EUR/USD chart is the one primary series; a `--size-icon` token, because compact halved the
checkbox and the search icon (both were sized with `--space-16`).

**What the screens look like without layout components.** This version is the "before" for the
next step. The design system has 16 components, all of them content (buttons, fields, cards,
tables, charts); none for page layout. So each screen writes its own layout CSS, and the two
dashboards solve the same problems differently (measured at 1440×900, Brand A dark, 4 Dec):

| | FX dashboard | Market dashboard |
|---|---|---|
| Layout CSS | 283 lines | 473 lines |
| Gap between widgets | 4px (`--space-8`) | 8px (`--space-16`) |
| Page padding | 4px | 12px |
| Side panel | 357px (¼ of the width), fixed | 326px (3 of 12 columns), fixed |
| Close or resize the side panel | No | No |
| Column edges line up across rows | No: KPI row is 6 × 2 columns, the body below splits 7 : 5 | No: converter and movers start at 784px, under no KPI edge |
| Fills the height | Yes (after the 4 Dec fix) | No: empty band under the widgets |
| Scrolling | At 1280×720 the main area scrolls with a hidden scrollbar | Main area scrolls on its own |

Same tokens, same rules, two different answers to "page with widgets and a side panel".
Guideline 3 ("edges align") was in CLAUDE.md and the AI ran its screenshot self-check, and the
edges still don't align. The self-check only sees static screenshots, so it can't catch a panel
that won't close or a scroll area that hides its scrollbar.

Next (decided 4 Dec): add layout components (AppShell, SidePanel, WidgetGrid), then build the
Watchlist with them, so this version and the Watchlist compare before and after.

To do: save the 1 Dec prompt as `prompts/08-fx-dashboard.md`.

### 9. Layout components (after)

Built on 4 Dec in a cloud session from the spec I approved the same day. Three new components:
**AppShell** (page frame: nav, header, main, side panel; fills the viewer and is the only thing
that decides what scrolls), **SidePanel** (collapses to a slim rail, resizes by drag or ←/→
between 240 and 480px, keeps its content while collapsed) and **WidgetGrid** (12 columns, the
gap built in, `subgrid` for a stack of small widgets, `fill` to reach the bottom). New tokens:
`--size-panel-min/default/max`. CLAUDE.md now says page layout comes from these components,
and `npm run check:prototypes` fails when a screen's CSS builds its own (overflow, `100cqh`,
`repeat(12`, hidden scrollbars, panel widths). Rule 8 gained four interaction checks.

Same measurements as version 8 (1440×900, Brand A dark):

| | FX before | FX after | Market before | Market after |
|---|---|---|---|---|
| Screen CSS | 283 lines | 187 lines | 473 lines | 361 lines |
| Page-layout rules broken (`check:prototypes`) | 7 | 0 | 5 | 0 |
| Gap between widgets | 4px | 8px | 8px | 8px |
| Page padding | 4px | 8px | 12px | 8px |
| Side panel | 357px, fixed | 320px, collapse + resize | 326px, fixed | 320px, collapse + resize |
| Left nav | none | none | 112px, 16px items, fixed | 224px, 32px items, collapses to icons |
| Column edges line up across rows | No | Yes | No | Yes |
| Fills the height | Yes | Yes | No | Yes |
| Scrolling at 1280×720 | Hidden scrollbar | Only main scrolls, scrollbar visible | Main scrolls | Only main scrolls, scrollbar visible (grid reflows to full-width rows) |

Interaction checks (Playwright, both screens): collapse and reopen by mouse and keyboard, drag
and ←/→ resize stopping at 240/480px, 1280×720 scroll, Tab order nav → header → widgets →
panel with a visible focus ring on every stop. All pass after one fix: focus was lost when the
collapse button disappeared; it now moves to the button that replaces it.

Review fix the same day: Wen saw the Market nav "not updated". Compact density had halved SideNav
(width and item height used `--space-32`: 112px wide, 16px items), the same bug as the checkbox
in version 8, and it was the only part of the frame that couldn't collapse. New size tokens
`--size-nav-width` (224px) and `--size-nav-item` (32px) keep it fixed in every density; SideNav got
`collapsible` and the same raised-card surface as SidePanel; AppShell now places nav, content and
panel in one padded row. Lesson: a density scale has to say which sizes it must not touch.

What the grid exposed: widgets have a minimum width, and a fixed 12-column split doesn't know it.
At 1440 with a 320px panel a 2-column widget is about 160px, too narrow for a 3-column table, so
"Top movers" lost its rate column (the rates table beside it has every rate). At 1280 the FX
rates table and 52-week range scroll sideways inside their cards by about 30px; collapsing the
panel fixes it. The grid only reflows below 720px.

Next: a Widget component (Card + title + loading/empty/error) so states look the same everywhere,
then the Watchlist on my Mac with these components, logged as workflow v1 screen 2.

## Observations so far (draft: rewrite in my own words)

1. The design system caps what the AI can make. With 12 tokens the screen looked like a
   wireframe; adding surface, elevation and data tokens changed the look more than layout
   prompts did.
2. The AI follows the rules most of the time, not always: it edited the Figma export once.
   Rules need a check (lint, review), not only text.
3. An AI that can't see its output misses visual bugs. The table overlap lasted three versions
   and was caught by a screenshot review.
4. My prompts became more specific: version 2 named widgets; versions 4–6 named tokens, values
   and contrast targets, and needed fewer rounds.
5. Design decisions stay with me: what to emphasize, which reference to follow, and which
   trade-offs to accept (contrast vs. the reference's dim grays).
6. Layout is the next cap. Content components made screens consistent; layout written per screen
   is where spacing, alignment and interaction drift (version 8). A rule in text didn't fix it;
   a component plus a check did (version 9: 12 broken layout rules to 0, edges aligned, panel
   closes and resizes).

## Open an old version

```bash
git fetch --tags
git checkout proto-02-dashboard-first   # any tag from the table
npm ci
npm run storybook   # versions 1–2: Storybook → Prototypes
npm run dev         # versions 3–6: prototype viewer on http://localhost:5173
git checkout main   # back to the latest
```

## Adding the next version

1. Commit the prototype.
2. Screenshot it at 1440×900 (Brand A, plus dark if relevant) into `img/NN-name.png`.
3. Save the prompt in `prompts/NN-name.md`.
4. Add a row to the timeline and a short section: what changed, what the AI got wrong, what fixed it.
5. Tag it: `git tag -a proto-NN-name -m "…"` and `git push origin --tags`.
