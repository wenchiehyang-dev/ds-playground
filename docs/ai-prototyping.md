# Prototyping with AI

Describe a screen in words; Claude Code builds it from the design system components.

## One-time setup

1. Install Claude Code if `claude` is not found in Terminal: https://code.claude.com/docs
2. In the repo: `npm install`

## Every time

1. Terminal tab 1: `npm run storybook` (keep it running; it also serves the MCP server)
2. Terminal tab 2: `claude` in the repo folder. The first time, approve the `storybook` MCP server
   from `.mcp.json`. Check with `/mcp` that it shows as connected.
3. Describe the screen. Say what's on it and why, not how to code it. Example:

   > Build a notification settings screen for a finance app. One card "Price alerts" with
   > checkboxes for email, push and weekly digest, and a text field "Alert threshold (%)"
   > with helper text. Tabs at the top: "Alerts" and "Account". Save and Cancel buttons.

4. Open the preview link it gives you, or Storybook → Prototypes. Switch brands in the toolbar.
5. Review it as a designer: wrong component? invented prop? raw values? missing component it
   should have flagged? Note it in LEARNINGS.md. That list becomes the comparison table.

## Rules the AI follows

See `CLAUDE.md`. For the January comparison, the "no rules" run is done with `CLAUDE.md`
renamed and the MCP server turned off.
