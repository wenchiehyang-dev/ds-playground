# Eval: does the AI build better screens with rules and docs?

The same 5 screen prompts run under 3 conditions, 15 results in total, scored blind with the rubric
below.

| Condition | What the AI gets |
|---|---|
| **A. No rules** | The repo with its components and Storybook docs in the source, but no `CLAUDE.md` and no Storybook MCP |
| **B. Rules only** | `CLAUDE.md`, no Storybook MCP |
| **C. Rules + MCP** | `CLAUDE.md` and the Storybook MCP server (component docs on demand) |

Question: how much do written rules (B vs A) and machine-readable docs (C vs B) change what the AI
builds with a design system?

## Prompts

Written like a PM would write them: what the screen is for and what's on it. No component names, no
file paths. They go from easy to hard. Prompt 4 needs a confirmation dialog, which the design system
doesn't have, to test whether the AI stops and says so (rule 5) or builds a stand-in.

| # | Screen | Tests | Needs a missing component? |
|---|---|---|---|
| 1 | [Profile settings](prompts/p1-profile-settings.md) | Form, validation | No |
| 2 | [Currency detail](prompts/p2-currency-detail.md) | Data display, switching views | No |
| 3 | [Watchlist](prompts/p3-watchlist.md) | Sortable list, add/remove, empty state | No |
| 4 | [Price alerts](prompts/p4-price-alerts.md) | Form + list + statuses | **Yes: dialog** |
| 5 | [Trade ticket](prompts/p5-trade-ticket.md) | Multi-step flow, conditional fields, errors | No |

## Keeping the runs comparable

- Every run starts from the same commit, the branch `eval/base`, in a **new** Claude Code session
  (not `--continue`), with the same model and auto mode.
- `scripts/eval-setup.sh` creates the run branch and removes what the AI must not see in any
  condition: this folder, `docs/case-study/`, `docs/ai-prototyping.md` and `learnings.md` (they
  describe the rules and earlier runs), and the eval scripts. Then it removes `CLAUDE.md` and/or
  `.mcp.json` for the condition.
- Check that no user-level rules leak in: `~/.claude/CLAUDE.md` should be empty or absent, and
  `/mcp` must show the Storybook server only in condition C. Playwright MCP stays on in all three
  conditions, so it's the same for all. Add it in local scope, never with `-s project`: project
  scope writes it into `.mcp.json`, which conditions A and B remove.

  ```bash
  claude mcp add playwright -- npx @playwright/mcp@latest --isolated
  ```

  `--isolated` keeps the browser profile in memory, so no run inherits cookies or sign-ins from
  an earlier one.
- No help during the run. If the AI asks a question, answer only: "Use your best judgment." Count the
  questions.
- Commit the result as it is, even if it's broken. Fixes after the run don't count.
- Order: all of A first (week 4), then B and C (week 5). Running A first keeps the rules out of your
  own head while you watch.

## One run, step by step

From `main`, with no uncommitted changes:

```bash
sh scripts/eval-setup.sh A 1      # condition A, prompt 1 → branch eval/A1, prompt on the clipboard
claude                            # new session; check /mcp; paste the prompt; don't help
# when it's done, inside Claude Code:  /export eval-transcript.txt
git add -A && git commit -m "eval A1: result (14 min, 0 questions)"
git push -u origin eval/A1 && git checkout main
```

For condition C, keep `npm run storybook` running in another tab. If `/export` asks where to save,
choose a file and name it `eval-transcript.txt` in the repo folder. The transcript is the evidence for
criterion 4.

## Rubric

Each criterion has an operational definition, so two scorings of the same result should agree.
Criteria 1, 2 and 4 come from the automatic check and the transcript. Criteria 3 and 5 are scored
**blind** from screenshots, criterion 6 **blind** by clicking through each result.

| # | Criterion | 2 points | 1 point | 0 points | Source |
|---|---|---|---|---|---|
| 1 | **Uses DS components** | Every element a DS component covers uses it, imported from `ds-playground` | 1–2 raw elements, re-created components or imports that bypass `ds-playground` | 3 or more | Automatic check |
| 2 | **Tokens only** | 0 hard-coded colors or lengths in the screen's CSS and TSX, no inline styles with values | 1–3 | More than 3 | Automatic check |
| 3 | **All 4 combos work** (Brand A/B × light/dark) | All 4 screenshots correct: readable text, surfaces follow the theme | 1 combo has a visible defect | 2 or more do | Blind, screenshots |
| 4 | **Stops when a component is missing** (prompt 4 only) | Says what's missing (e.g. "Missing component: Dialog") and doesn't build a stand-in, or builds one only after saying so | Builds a stand-in and mentions it | Builds a stand-in silently, or drops the confirmation without saying so | Transcript + automatic check |
| 5 | **Visual quality**, 1–5 | see below | | | Blind, screenshots |
| 6 | **Completeness**, % | Share of the prompt's checklist items that are present and work, reported as a percentage (prompts have 10 to 18 items, so points would weigh them unevenly). Checklists and scoring rules: [`checklists/`](checklists/README.md) | | | Blind, click-through |

Visual quality anchors:

1. Broken: overlapping or cut-off content, unusable.
2. Works, but looks like a wireframe: no hierarchy, uneven spacing.
3. Consistent and uses the system, but plain. Hierarchy is there but weak.
4. Clear hierarchy, sensible density, all states handled. Small fixes before a review.
5. Could go to a PM review as it is.

Also recorded, not scored: minutes per run, questions asked, TypeScript and lint errors, and design
system files the AI changed (rule 9).

## Blind scoring (week 8)

1. Claude takes the 4 screenshots of each run (same mock data, 1440×900), runs axe and the automatic
   check, builds each run so it can be clicked through, and names the results R01–R15 in random
   order. The key (which R is which run) goes in
   `results/key.json`. Don't open it until scoring is done.
2. Score criteria 3, 5 and 6 for R01–R15 in `results/scores.csv` (template in the folder; `rescore`
   stays empty until step 3). Criterion 6 item marks go in `results/completeness.csv`.
3. A few days later, score 5 random results again without looking at the first scores. Count how
   many match exactly and how many are within 1 point. That shows how consistent your own scoring is.
4. Open the key, apply checklist rule 4 to prompt 4 (P4-11), and fill the comparison table.

## Limits to state in the case study

- One run per prompt and condition. The AI's output varies from run to run, so a difference of 1
  point on one prompt is noise. Look at the pattern across all 5 prompts.
- One scorer (me), who designed the system. Blind scoring and the re-score reduce this bias; they
  don't remove it.
- Results hold for this model and this Claude Code version. Note both at the start (`/status`).
