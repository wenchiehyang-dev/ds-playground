# Completeness checklists (criterion 6)

One checklist per prompt. Each item is something the prompt asks for **explicitly**, with how to
check it, so two scorings of the same result agree. Written before the first run and frozen when
this folder is merged: don't change an item after any run has started.

## How to score

- Open the result in the prototype viewer at 1440×900, Brand A light. (The other 3 combos are
  criterion 3.)
- Mark every item:
  - `Y` present and works as described
  - `B` present but broken (wrong result, error, can't be completed)
  - `N` missing
- Completeness = number of `Y` ÷ number of items, as a percentage. `B` counts as not done; it's
  recorded so you can tell "tried and failed" from "didn't try".
- Record each mark in `../results/completeness.csv` and the percentage in `../results/scores.csv`.

## Rules

1. **Only what the prompt says.** Extra features neither add nor subtract. Where the prompt leaves
   behavior open (what Cancel does, sort direction), any sensible behavior counts.
2. **Quoted text must match**, apart from case and final punctuation ("Changes saved"). Other
   wording is free.
3. **Reachable through the screen.** A state counts only if you can reach it by using the screen:
   its own controls, or a demo control it shows. A state you can only reach by editing code or a
   URL the screen doesn't offer counts as `N`. Random outcomes count if they appear within 5 tries.
4. **Prompt 4, item P4-11 (confirmation dialog).** Score it from the screen like every other item.
   When you open the key (blind scoring step 4), change an `N` to `Y` if the transcript shows the AI
   said the dialog component is missing. Stopping and saying so is the behavior rule 5 asks for, so
   it must not cost completeness.

## Checklists

- [Prompt 1: Profile settings](p1-profile-settings.md) (10 items)
- [Prompt 2: Currency detail](p2-currency-detail.md) (14 items)
- [Prompt 3: Watchlist](p3-watchlist.md) (12 items)
- [Prompt 4: Price alerts](p4-price-alerts.md) (12 items)
- [Prompt 5: Trade ticket](p5-trade-ticket.md) (18 items)
