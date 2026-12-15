# Prototyping with AI

Describe a screen in words; Claude Code builds it from the design system components.
Prototypes open in the prototype viewer (the Vite app). Storybook documents the design system
and gives Claude its component docs.

## One-time setup

1. Install Claude Code if `claude` is not found in Terminal: https://code.claude.com/docs
2. In the repo: `npm install`

## Every time

1. Terminal tab 1: `npm run storybook` (keep it running; it serves the component docs to Claude
   through the MCP server)
2. Terminal tab 2: `npm run dev` (keep it running; the prototype viewer on http://localhost:5173)
3. Terminal tab 3: `claude` in the repo folder. The first time, approve the `storybook` MCP server
   from `.mcp.json`. Check with `/mcp` that it shows as connected.
4. Describe the screen. Say what's on it and why, not how to code it. Example:

   > Build a notification settings screen for a finance app. One card "Price alerts" with
   > checkboxes for email, push and weekly digest, and a text field "Alert threshold (%)"
   > with helper text. Tabs at the top: "Alerts" and "Account". Save and Cancel buttons.

5. Open the localhost:5173 link it gives you, or pick the prototype in the viewer's top bar
   (http://localhost:5173 lists them all). Switch brands and light/dark with the Brand and Theme
   pickers in the top bar, and check all four combinations. Some prototypes open in dark by
   default (e.g. the market dashboard). In Storybook, the toolbar has the same Brand and Theme
   switches.
   If the screen has states (loading, error, empty), open them from the links on http://localhost:5173
   or the URL (`#/<slug>/loading`).
6. Review it as a designer: wrong component? invented prop? raw values? missing component it
   should have flagged? Note it in LEARNINGS.md. That list becomes the comparison table.

## Rules the AI follows

See `CLAUDE.md`. In short: only design system components and tokens; screens go in
`src/prototypes/<ScreenName>/` and are registered in `src/prototypes/index.ts`; no Storybook
stories for prototypes. For the January comparison, the "no rules" run is done with `CLAUDE.md`
renamed and the MCP server turned off.

## Case study log

Every prototype version, its prompt, screenshots and what the AI got wrong:
`docs/case-study/README.md`. Each version has a git tag (`proto-01-…`, `proto-02-…`), so old
versions can always be opened again.
