# DS Playground: rules for AI

A made-up two-brand design system: Brand A (product name Evenrate) and Brand B (Northcurve). Tokens come from Figma variables;
components live in `src/components` and are documented in Storybook.
Prototypes (screens built from the components) live in the Vite app, the prototype viewer,
not in Storybook. Storybook only documents the design system.

## Building screens (prototypes)

1. **Read the docs first.** Storybook must be running (`npm run storybook`): it serves the docs
   through the Storybook MCP server. Call `docs-list` once, then `docs-show` for every component
   you plan to use.
2. **Use only design system components**, imported from `'ds-playground'`:
   `import { Button, TextField } from 'ds-playground';`
   Never re-create a button, input, checkbox, tabs, card or badge, and never use raw `<button>`
   or `<input>` for something a component covers.
   **Page layout comes from components too:** `AppShell` (the page frame: nav, top bar, header, main, side
   panel; it fills the viewer and decides what scrolls; dashboards use `frame="flat"`), `SideNav` (left navigation, full height;
   add `collapsible` and the product `mark`; `sections` for Favorites/Dashboards, `footer` for status, with `<ViewerControls />` from `src/ViewerControls` at its top so the viewer's settings sit in the nav), `TopNav` (the app bar over main: section links
   as tabs, search, alerts, account), `SidePanel` (a right-hand panel that
   collapses and resizes) and `WidgetGrid` (the 12-column widget grid, gap built in). Never build
   your own page frame, top bar, scroll container, panel or widget grid.
3. **Use only documented props.** If a prop is not in the docs, it does not exist.
4. **Tokens only.** Screen CSS (a CSS Module next to the screen) is only for the inside of widgets:
   flex/grid, gap, padding, max-width. It never sets `overflow: auto|scroll`, `100cqh`/`100vh`,
   `repeat(12, …)` or a panel width: AppShell, WidgetGrid and SidePanel own those
   (`npm run check:prototypes` fails if a screen does). Values must be CSS variables: `var(--space-*)`, `var(--color-*)`,
   `var(--typography-*)`, `var(--font-*)`, `var(--size-*)`. No hex, rgb, named colors, px or rem (0 is fine).
   **Text:** components already set their own text styles. For text a screen styles itself, use one of
   the 17 styles (Foundations/Typography) and set all of its tokens together:
   `font-family`, `font-size`, `line-height`, `font-weight`, `letter-spacing` from
   `--typography-<group>-<size>-*` (Display also has `font-stretch`). One exception, emphasis: keep the style's tokens but
   use `font-weight: var(--font-weight-medium)` for an instrument's or item's name (a headline too), a widget's main
   value and AI-written text (design guidelines 9 and 10). Nothing else changes weight. Display (xl–xs) = titles,
   Body (l–xs) = running text, Label (l–xs) = short UI text, Data (l–xs) = every number.
   Prefer semantic colors (`--color-text-subtle`) over the raw palette (`--color-blue-600`).
   **Icons:** lucide-react only. Size 16, `strokeWidth` 1.75, `currentColor`, `aria-hidden` when next
   to a text label. Pass the icon component to design system props (`icon={Search}`); for an icon placed
   directly in a screen use `<Bell {...iconProps} />` (`iconProps` from `'ds-playground'`). An icon without
   a label needs an accessible name (`<Button icon={X} iconOnly aria-label="Close" />`). No decorative icons.
5. **If no component fits, stop.** Do not build a stand-in. Reply with
   `Missing component: <name>, needed for <purpose>` and ask how to proceed.
6. **Where screens go:** `src/prototypes/<ScreenName>/` with `<ScreenName>.tsx` and
   `<ScreenName>.module.css`. No `.stories.tsx`: prototypes are not in Storybook.
   **Every screen's frame is `ProductShell`** (`src/prototypes/shared/ProductShell.tsx`): AppShell flat, compact, with the
   product's one SideNav and TopNav (`shared/nav.ts`, whose values are prototype slugs: the nav is how a reviewer moves
   between prototypes; there is no prototype picker) and the brand's logo (`shared/brand.tsx`). Add a new screen to
   `shared/nav.ts` as well as to the registry. Follow `src/prototypes/FxDashboardV3` for a
   dashboard (AppShell flat + TopNav + SideNav + WidgetGrid + SidePanel). FxDashboardV3 is the code twin of the
   designer's Figma v3 frame: when a guideline below is unclear, copy what it does.
   - **Register it** in `src/prototypes/index.ts`: a kebab-case `slug` (used in the URL), a `name`,
     a one-line `description` and the `component`.
   - **States worth reviewing** (loading, error, empty) go in `variants`, each a small component
     that renders the screen with a fixed state (see `src/prototypes/Watchlist/variants.tsx`, or `stateVariants` in `src/prototypes/shared/variants.tsx`).
   - **Page frame:** a screen with more than one widget is an `AppShell`. It fills the viewer's stage
     and only its main area and the panel body scroll (scrollbars hidden; wheel, trackpad and keyboard scroll). Put the widgets in
     `WidgetGrid`s inside it (`fill` on the last one) and supporting content (chat, details) in a
     `SidePanel` as its `panel`.
   - **Density: always compact.** Every screen's root element (the `AppShell`) sets
     `data-density="compact"`, like `src/prototypes/FxDashboardV3`. All spacing and text tokens then resolve to the compact scale
     (Foundations/Spacing). Keep using the normal tokens (`--space-*`, `--typography-*`); never
     hard-code smaller sizes or shrink anything by hand.
7. **All four combos (Brand A/B × light/dark) must work.** Never hard-code a brand or theme color,
   and never check the theme in code: dark mode is token-only (`data-theme="dark"` next to
   `data-brand` swaps the semantic tokens). The viewer's Brand and Theme pickers (or `?brand=b`,
   `?theme=light` in the URL) switch them; check all four. The viewer opens every screen in dark;
   a screen meant to open in light sets `defaultTheme: 'light'` in its registry entry. Use `--color-text-danger` for error text and
   `--color-border-focus` for focus rings and selected states (not `--color-action-primary`).
   **Glow** (`?theme=glow`, the Figma "Glow background" frame) is a third theme: dark plus a page glow behind the
   top of the page and frosted widgets (`--gradient-page`, `--color-surface-widget`, `--effect-backdrop-widget`). It is
   token-only too: a dashboard built from AppShell flat + Card needs nothing extra. Check dashboards in Glow (Brand A) as well.
8. **Look at it before you say it's done.** After building or changing a screen, open it in the
   prototype viewer with the Playwright MCP and take a screenshot in each of the four combos
   (Brand A light, Brand A dark, Brand B light, Brand B dark). Look for visual defects: text or
   icons that are unreadable or invisible, overflow, clipping, overlap, misalignment, broken layout,
   colors that didn't switch with the brand or theme. Fix every defect, screenshot again, and don't
   report the screen as done until all four are clean.
   **Then check the interactions** with the Playwright MCP (once, in any combo):
   1. Collapse and reopen every SidePanel and SideNav, with the mouse and with the keyboard (Tab to the
      button, Enter).
   2. Drag the panel's resize handle, then focus it and press ←/→: the width changes and stops at
      240px and 480px.
   3. At 1280×720, scroll the main area: only main scrolls, the header and panel stay put
      (scrollbars are hidden by design).
   4. Tab through the whole screen: every focused element shows a focus ring and the order follows
      the layout (nav, header, widgets left to right and top to bottom, panel).
   Report each check as pass or fail; fix every fail and check again before reporting done.
9. **When done,** the viewer must be running (`npm run dev`). Reply with the prototype's URL,
   `http://localhost:5173/#/<slug>`, plus `http://localhost:5173/#/<slug>/<variant>` for each variant.
   Call `stories-preview` only when you changed a design system component, token or Storybook doc,
   and include those preview links too.
10. Don't change `src/components`, `tokens/` or `.storybook/` unless asked.

## Screen design guidelines

Apply these to every screen, on top of the rules above. They describe *how* a screen should look;
the rules above describe *what* it may be built from.

1. **Start from the job.** Name the one question the screen answers. The most important number
   goes top-left and is the largest thing on the screen.
2. **Hierarchy: max 3 text levels**: page title, widget title, labels/values. Everything else is
   secondary (subtle color, smaller), not a fourth level.
3. **Grid.** `WidgetGrid`: 12 columns, one gap built in (don't add your own). Put each widget, a
   `Card fullWidth`, directly in a `WidgetGrid.Item` so widgets in a row have equal height and edges
   align. For a stack of small widgets beside a tall one, use `WidgetGrid.Item subgrid` (its children
   stay on the same column lines), never a separate flex or grid layout. Design for 1920×1080 (the Figma v3
   frame) and check 1440 too: under 960px of grid width WidgetGrid stacks widgets full width and puts small tiles
   3 per row, and a subgrid under 400px stacks its items. Don't fight this with your own breakpoints.
4. **Density.** Every screen is compact (rule 6), the same density as FxDashboardV3: small buttons
   (`size="sm"`), table text in Data S (14px in compact), no text under 12px. Widgets are `Card`s at their
   default density: padding and title gap `--space-24` (15px in compact), title in Display S. The page title is
   `AppShell.Header size="md"`. `AppShell frame="flat"` sets the page padding (`--space-32`) and the gap
   between groups (`--space-48`); WidgetGrid sets the gap between widgets. Inside a card, groups (blocks with their
   own label or heading, e.g. Biggest move's parts, two news items) are `--space-32` apart (`.stack` in
   `shared/shared.module.css`); lines inside one group use `--space-4` to `--space-16`.
5. **Surfaces: one flat page, outlined widgets.** Dashboards use `AppShell frame="flat"`: nav, top bar, main
   and panel share `--color-surface-page` and are divided by 1px `--color-border-strong` lines. Widgets are
   `Card`s with the default `elevation="outline"` (1px `--color-border-default`, radius 12), so they read as
   groups without a second background. Borders go by strength: `--color-border-subtle` for rows and hairlines
   inside a card, `-default` for card outlines and dividers, `-strong` for app frame lines and form fields
   (inputs, selects, textareas), `-control` for secondary buttons and badges, `-focus` for focus rings and the selected state. A pair or KPI
   picker is a row of `Stat`s with `onSelect` (the picked one is raised); selected nav items and tabs come
   styled by their components.
6. **Numbers.** A Data style (Roboto Mono); tabular figures; right-aligned in tables; fixed decimals (4 for FX rates, 2 for %);
   an explicit + or − sign on changes. Up/down color (`--color-change-up/down`) goes **only** on
   change values (use `Delta`), never on the value itself. One exception: a sparkline is colored by the sign
   of its own period's change (`Sparkline tone="change" baseline`, a dotted line at the start value). A chart's
   headline change must cover the chart's period (a 30-day chart shows the 30-day change, not 1D).
7. **Color.** The brand color (`--color-action-*`) is only for the primary action and the selected
   state. Unread alerts use `--color-status-notification` (the bell's `indicator` dot, a SideNav badge with
   `badgeTone="notification"`); `--color-status-danger` is only for errors. Suggested follow-ups in a chat are
   `Button variant="tonal"`. Charts: one `--color-dataviz-primary` series (+ `-area` fill), the rest `--color-dataviz-muted`,
   gridlines `--color-dataviz-grid`.
8. **Charts.** Minimal axes and gridlines. A price chart puts its value axis on the right with the last
   value as a tag (`LineChart valueAxis="right"`). Label lines directly instead of using a legend. Exception: a
   stacked bar whose parts can't be labeled in place gets one line of legend under it (Euro area 10Y spreads).
9. **Instruments and tables.** Every instrument (stock, index, currency pair, bond, commodity) shows a `SymbolLogo`
   next to its name wherever it is listed: table rows, lists, widget headers. A stock gets its issuer's logo, a pair,
   index or bond `flags`, a commodity an `icon` (a country row, like the 10Y spreads, may use `Flag` alone). A table column holds one kind of fact: the name column holds only the
   name; where it trades (venue · currency) gets its own Market column, as in the Watchlist. The instrument's name and a widget's main value are medium weight (rule 4).
10. **AI-written content** (summaries, explanations): a `Card` with the `Sparkles` icon and a "Beta" `Badge` in the
   title; one point per line, each with an icon for its topic; text in Body L, medium. The disclaimer (where the data
   comes from, "AI summaries can be wrong. Not investment advice.") goes in the Card's `footer`, which stays at the
   bottom. Never leave the disclaimer out (see the Watchlist's AI summary).
11. **States.** Every widget has loading, empty and error states.
12. **Self-check.** Take the rule 8 screenshots at 1440px wide (all four combos) and run the rule 8
    interaction checks, review them against this list, fix what's off, and repeat (max 3 rounds).
    Report what changed each round and show the final screenshots.

If a guideline needs a token or component that doesn't exist, list it and ask before adding it
(rule 5 and rule 10 still apply).

## Project commands

- `npm run dev`: prototype viewer on http://localhost:5173 (`#/` lists every registered prototype)
- `npm run storybook`: Storybook on http://localhost:6006 (also serves the MCP server at `/mcp`)
- `npm run tokens`: rebuild CSS from `tokens/` after a Figma export
- `npm run check:prototypes`: fails if a screen's CSS builds its own page layout (rule 4)
- `npm run lint`, `npx tsc -b`, `npm run check:prototypes`: checks to run before finishing
