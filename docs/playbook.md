# Playbook: prototyping with AI on a design system

For designers and developers who want to understand this workflow or try it.

**What it does.** You describe a screen in a sentence or two. Claude Code builds it from the design system's own
components, checks its own work and gives you a link. Minutes later you have a working, clickable screen in both
brands, light and dark, with loading, empty and error states. You refine it as a designer, and the refinements every
screen should get become rules, so the next screen starts closer to your standard.

**The idea:** the designer sets the quality once; components and rules carry it to the next screen.

## See it first (no setup)

- **Prototype viewer:** https://wenchiehyang-dev.github.io/ds-playground/. Open *My watchlist*: the Bitcoin and
  Ether rows change every few seconds (live prices), and each table group says whether it is live, ECB daily or sample.
  Then switch Brand and Theme at the bottom of the left nav. Try `#/watchlist?theme=glow` and `#/watchlist/loading`.
- **Storybook** (the component docs Claude reads): https://wenchiehyang-dev.github.io/ds-playground/storybook/

The design system and both brands (Evenrate, Northcurve) are made up. See the [README](../README.md) for where the
data comes from.

## 1. How the pieces connect

```mermaid
flowchart TB
  subgraph DS["Design system: set up once, kept in sync"]
    F["Figma<br/>variables + reference screens"] -->|export JSON| T["Tokens"] -->|npm run tokens| V["CSS variables"] --> K["Components"] --> S["Storybook docs<br/>+ MCP server"]
  end
  subgraph LOOP["Every screen"]
    A["Claude Code"] -->|builds| P["Screen"] --> Q["Self-check<br/>scripts + Playwright"] --> D["Designer review<br/>in the viewer"]
  end
  S -->|component docs| A
  R["CLAUDE.md<br/>rules + guidelines"] --> A
  F -.->|frame link| A
  D -->|refinements| A
  D -->|Before we finish| R
```

| Piece | What it does | Where it lives |
|---|---|---|
| Figma | Design decisions: variables (color, spacing, type) and reference screens | Figma file (not in the repo) |
| Tokens | Figma variables as JSON, built into CSS variables per brand, theme (dark, light, Glow) and density | `tokens/figma/` (raw exports, never edited), `tokens/hand/` (added by hand), `src/tokens/*.css` (built) |
| Components | React components, imported as `'ds-playground'`: content (Button, Table, Card, charts…) and layout (AppShell, SideNav, TopNav, WidgetGrid, SidePanel) | `src/components/` |
| Storybook | Docs for every component and foundation; serves them to Claude through an MCP server | `*.stories.tsx`, `src/docs/*.mdx`, `.mcp.json` |
| CLAUDE.md | The rules Claude follows: what to build from, what's forbidden, 12 screen design guidelines, the self-check | [`CLAUDE.md`](../CLAUDE.md) |
| Prototypes | The screens, each in the shared product frame | `src/prototypes/<Screen>/`, registry `index.ts`, frame `shared/ProductShell.tsx`, nav `shared/nav.ts` |
| Viewer | Opens each screen by URL, with Brand and Theme pickers | `npm run dev`, `src/App.tsx` |
| Checks | Rules a script can check; screenshots and clicks through the screen | `scripts/check-prototypes.mjs`, lint, tsc, Playwright MCP |
| Live site | Viewer and Storybook, deployed on every push to `main` | `.github/workflows/pages.yml` |

Words, for designers: a **token** is a named value, like a Figma variable. A **prop** is a component setting, like a
variant property in Figma. **MCP** is how Claude uses a tool: here it reads Storybook and drives a browser.

## 2. Set up once

You need a Mac (Linux should work, not tested), [Node 22](https://nodejs.org), Git, access to this repo, and a Claude
plan that includes Claude Code (Pro or higher; the free plan doesn't).

```bash
# 1. The repo and its packages
git clone https://github.com/wenchiehyang-dev/ds-playground.git
cd ds-playground
npm ci

# 2. Claude Code (or: brew install --cask claude-code)
curl -fsSL https://claude.ai/install.sh | bash
claude --version

# 3. Playwright MCP, so Claude can open the screen, take screenshots and click through it
claude mcp add playwright -- npx @playwright/mcp@latest --isolated
```

- `--isolated` keeps the test browser's profile in memory: no cookies or logins are saved.
- Add Playwright in the default (local) scope, never with `-s project`: that writes it into `.mcp.json`, which
  everyone shares through the repo.
- The Storybook MCP server is already in `.mcp.json`. The first time you run `claude` in the repo, approve
  `storybook`.
- Use `npm ci`, not `npm install`, so `package-lock.json` stays as it is. If Git won't switch branches because of
  `package-lock.json`, run `git restore package-lock.json`.

## 3. Every session

Three terminal tabs, all in the repo folder:

| Tab | Command | Why |
|---|---|---|
| 1 | `npm run storybook` | Component docs on http://localhost:6006, and the MCP server Claude reads them through |
| 2 | `npm run dev` | The prototype viewer on http://localhost:5173 |
| 3 | `claude` | Claude Code. Type `/mcp`: `storybook` and `playwright` should both be connected |

One task per session: start each new screen on its own branch (`git switch -c price-alerts`) and with a fresh
context (`/clear`, or quit and run `claude` again).

## 4. From one prompt to a screen

**A real first prompt.** The Watchlist (15 Dec) started from one sentence, logged by the session as:

> Build a Watchlist prototype (FX pairs), following CLAUDE.md.

No Figma design, only the rules and components. It was a working screen 8 minutes later, with 0 corrections.

**A template** for when you know more:

```text
Build a <screen name> prototype following CLAUDE.md.
Job: <the one question the screen answers>.
On it: <the widgets, most important first>.
Data: sample.
```

- Say what and why, not how to code it.
- Name the job: the guidelines put its most important number top-left, in the largest type.
- Leave out colors, sizes and fonts: tokens and components decide them.
- If there is a Figma frame, paste its link. A reference beats a description (section 7).

**What Claude does without being asked** (it's all in CLAUDE.md):

1. Reads the component docs through Storybook (`docs-list`, then `docs-show` for each component it uses).
2. Builds the screen from design system components and tokens only, inside the shared product frame.
3. Registers it in `src/prototypes/index.ts` and the nav, with loading, empty and error variants.
4. Runs `npm run lint`, `npx tsc -b` and `npm run check:prototypes`.
5. Opens it with Playwright: screenshots in Brand A and B, light and dark, plus Glow; fixes what it sees. Then
   collapses and resizes the panels, scrolls at 1280×720, and tabs through the screen checking focus rings.
6. Replies with the screen's URL and one per state.

If no component fits, it stops and writes `Missing component: <name>, needed for <purpose>` instead of building a
stand-in. You decide what happens next.

**URLs** (the same on the live site):

| URL | Opens |
|---|---|
| `#/` | Every prototype |
| `#/<slug>` | The screen, in dark |
| `#/<slug>/loading`, `/empty`, `/error` | A fixed state |
| `?brand=b` | Brand B (Northcurve) |
| `?theme=light`, `?theme=glow` | Light, or Glow |

## 5. Refine it as a designer

- **One change per message, in designer words.** Real asks from the Watchlist: "Make the collapsed nav about 35%
  wider." "Center the ▲/▼ on the number." "Move venue and currency into their own column."
- **Check all four combos** (Brand A/B × light/dark) with the pickers before the next ask.
- **Bigger visual change? Design it in Figma** and paste the frame link. The FX dashboard took 40 minutes from the
  finished Figma frame to working code.
- **What to look for:** a re-created or invented component, a prop Storybook doesn't list, a raw value (hex, px), a
  missing state, a combo that breaks, a guideline the screen ignores.

Measured on the Watchlist: 33 asks after the first version in about 155 minutes, about 5 minutes each, each one live
in the working screen ([time log](case-study/time-log.md)).

## 6. Turn refinements into rules

At the end of a session, before `/clear`, paste this into the same Claude Code session:

```text
Before we finish:
1. Read this session's transcript (the newest .jsonl in ~/.claude/projects/ for this repo) and report:
   minutes from my first request to your last reply, and every change I asked for, one line each.
2. For each change, say if it should become a design system rule (token, component prop, or CLAUDE.md
   guideline) so the next screen gets it right without me asking. Don't edit CLAUDE.md yet, just list them.
3. Commit everything to a new branch "<screen>-refine", push it, and give me the branch name.
```

- **Several sessions in one day:** item 1 becomes "Read every session transcript from today (all .jsonl files in
  ~/.claude/projects/ for this repo modified on <YYYY-MM-DD>). For each session report: start and end time, minutes
  from my first request to your last reply, and every change I asked for, one line each."
- **To time the work:** add "Count active time only: leave out gaps over 15 minutes and usage-limit waits."

Then you decide which changes become rules, and ask Claude to add them. Where each kind goes:

| The change is about | Put it in | Example (15 Dec) |
|---|---|---|
| One value used in many places | A token | Nav width, panel widths (`--size-nav-width`, `--size-panel-*`) |
| How a component looks or behaves | The component: a default or a prop | Table groups collapse without the table jumping; a Card footer stays at the bottom; ▲/▼ centered in `Delta` |
| A pattern across screens | A CLAUDE.md guideline | A `SymbolLogo` next to every instrument; one kind of fact per table column |
| Only this screen | Nowhere | News in at most 2 columns |

**Prefer the component to a text rule.** A guideline gets skipped now and then; a decision inside a component can't
be. "Column edges align" was a guideline and the edges still didn't align; layout components took broken layout
rules from 12 to 0 ([case study, version 9](case-study/README.md#9-layout-components-after)).

On 15 Dec, two sessions with 50 asks produced 6 new rules. Most other design asks had gone straight into the
components during the session; the rest were for that screen only.

Changes to `tokens/` or `src/components/` need the designer's explicit OK (CLAUDE.md rule 10).

## 7. Where the quality comes from

| Layer | What it is | Here |
|---|---|---|
| 1. Reference screen | A designer designs the first screen of a new kind in Figma, with notes on intent | FX dashboard v3, about 4–5 h; its decisions became rules and components |
| 2. Decisions in components | Layout, states and recurring details built in, so they can't be skipped | AppShell, WidgetGrid, SidePanel, Table, Card |
| 3. Tokens and guidelines | Values from Figma variables; CLAUDE.md for patterns (hierarchy, numbers, color, charts, AI-written content) | `tokens/`, CLAUDE.md "Screen design guidelines" |
| 4. Self-checks | Scripts, screenshots and interaction checks before Claude reports done | `check:prototypes`, lint, tsc, Playwright |
| 5. Designer review | A designer reviews every output before anyone else sees it | You |

Same AI and same components each time; only the design input changed:

| Screen | Design input | Result |
|---|---|---|
| FX dashboard, 1 Dec | Prompt only | About 4 h of prompting; looked bad |
| FX dashboard v3, 14 Dec | Finished Figma frame | 40 min to working code |
| Watchlist, 15 Dec | No design; rules and components from FX v3 | 8 min first version, 0 corrections |
| Markets, 16 Dec | No design; existing widgets | About 8½ min, one fix round |

Hours, sources and caveats: [pitch numbers](case-study/pitch-numbers.md).

## 8. Limits

- **A new kind of screen needs its own reference first.** Only market dashboards are tested so far; no forms, flows
  or dialogs.
- **Usage limits cost time.** On a personal plan, one long day (15 Dec) lost more than 2 hours waiting for limits
  to reset.
- **Prototype code, not production code.** Read it as a working spec; don't ship it.
- **Tokens sync by hand:** export the Figma variables, put the JSON in `tokens/figma/`, run `npm run tokens`.
- **Claude follows the rules most of the time, not always.** That's why the checks and the review exist.

## 9. Using it on another design system

What you'd need, in this order:

1. Components in a repo with Storybook docs and `@storybook/addon-mcp`, so Claude can read them.
2. Tokens as CSS variables (brand, theme, density).
3. Layout components (page frame, grid, side panel); without them every screen invents its own layout.
4. A CLAUDE.md: what to build from, what's forbidden, design guidelines, the self-check. This repo's is a start.
5. A viewer that opens each screen by URL, with brand and theme pickers.
6. A check script for the rules a screen can break.

With an existing design system only the AI layer is new (rules, docs Claude can read, layout components, checks).
How long that takes is not measured yet.

**Why CLAUDE.md and not DESIGN.md?** Google's [DESIGN.md](https://github.com/google-labs-code/design.md) describes a
brand's look (tokens plus prose) in one file any AI tool can read. Here the tokens, components and docs already live
in the repo, so a DESIGN.md would be a second copy of the tokens to keep in sync. CLAUDE.md holds only what the code
can't: rules, guidelines and the self-check.

## More

- [`CLAUDE.md`](../CLAUDE.md): every rule and guideline
- [Case study log](case-study/README.md): every version, its prompt, screenshots and what went wrong
- [Time log](case-study/time-log.md) and [pitch numbers](case-study/pitch-numbers.md): how long it takes
- [`learnings.md`](../learnings.md): notes along the way
