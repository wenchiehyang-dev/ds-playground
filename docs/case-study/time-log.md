# Time log: how long the AI workflow takes

Raw timing for the pitch ("current way + time" vs "this workflow + time"). One section per day.
Times are Berlin time (CET). "Asks" are the changes I requested, one per line in the session report.

Sources: Mac Claude Code sessions = the session's own transcript report (timestamps in the `.jsonl`),
pasted into the project thread. Cloud thread = message timestamps (my message to the reply with the result),
so they include the AI's turn only, not my review time between asks.

## 15 Dec 2026: Watchlist, then the product frame

### Mac session 1 (transcript `05dc1bd8…`): Watchlist

| | |
|---|---|
| First request → last reply | 08:21 → 15:04 (403 min), but the last 4 h were idle before three git commands |
| Active work | 08:21 → 11:04 = **163 min** for **34 asks** |
| First pass (ask 1) | **8 min**, 0 corrections, "alright" (committed as `0d3abc6`, 08:34) |
| Designer refinement round (asks 2–34) | about 155 min for 33 asks, ending in `279a3a6` (11:04) |

Asks, by kind:

- First pass (1): build a Watchlist (FX pairs) following CLAUDE.md.
- Content (1): equities instead of FX (#3).
- Visual and interaction refinements (28, #5–#32): resizable left nav; "Add instrument"; full-width
  divider above market status; collapsed nav 35% wider; symbol logos (and for all stocks); tags with no
  border, subtle per-type background, more padding; AI summary and News wider, Biggest move narrower; more
  space between Biggest move groups; Symbol distribution colored per type, label next to number and %,
  bigger; ▲/▼ centered on the number; bolder name, last price and column headers; collapsible table
  groups at normal row height, no jump on expand; venue and currency in their own column; reorderable
  columns; last column right-aligned; top nav 40% taller; AI summary larger, bolder text, an icon per
  point, disclaimer pinned to the bottom; News at most 2 columns and as wide as the AI summary.
- Figma (1): build the screen in Figma (#33).
- Git (3): commit/push, merge main (#2, #4, #34).

### Mac session 2 (transcript `a2929358…`): nav, new screens, brands, Glow, subgrid

| | |
|---|---|
| First request → last reply | 15:10 → about 20:19 = **about 308 min**, including **about 65 min blocked by the usage limit** |
| Active work (derived) | about 243 min for **16 asks** |
| Commits | `c425e04` (18:04, nav, screens, brands, Glow), `77de7e9` (20:13, WidgetGrid subgrid fix) |

Asks: prototypes for every nav link (replaced by #10); remove all prototypes but Watchlist and FX
dashboard; choose prototypes from the left nav, no dropdown; Brand and Theme full width; fix the left nav
resize; rename Brand A to Evenrate; name Brand B and design its logo (Northcurve); Watchlist in the top
nav; remove Forex; cut the nav to FX dashboard, Watchlist, Equity indices, News; build Equity indices from
the FX template; build News; remove Screener and Portfolio; darker Glow; fix WidgetGrid.Item subgrid;
commit and push.

This session is product scope (two new screens, brand identity, navigation), not refinement of one
screen, so don't average it with session 1.

Second report on the same transcript (asked 16 Dec, stricter method: every gap over 15 min left out):
**58 min active** on 15 Dec. It left out the 65 min of usage limit (16:37–17:42), a 54-min stop before
that (15:41–16:35, probably the limit too), and 142 min of waiting for my next request (17:48–18:03,
18:04–20:10), part of which was likely my own review in the browser. It counts my first big message as one
request, so it lists fewer requests than the 16 asks above. The two reports measure different things:
308 min is wall clock, 58 min is the AI's turns plus short pauses.

## 16 Dec 2026: Markets home page (Mac session 2, continued)

Same transcript (`a2929358…`), on PR #19's branch. Active **24 min** (12:14–12:38) for 6 change requests.

| Time | Request | Result |
|---|---|---|
| 12:16 | My watchlist first in the left nav | done |
| 12:18 | Selected tile slightly transparent | new token `--color-surface-selected` (see-through in Glow) |
| 12:20 | A way to switch between Euro FX and Equity indices in Markets | I stopped its question at 12:23 |
| 12:24 | Markets is the home page: build it, breadcrumb on Euro FX rates and Equity indices | working page 12:27:52 (all four combos, no errors); reported done 12:29:18 after interaction and state checks |
| 12:32 | "Pinned pages" heading, same title size on every page, breadcrumb without the current page | fix round (breadcrumb and title are fixes to Markets) |
| 12:38 | Push | `f7fc589` (12:38:50) |

- **Markets first pass: about 8½ min** from my first Markets request (12:20:46) to done after checks
  (12:29:18); 3½ min from the clearer request (12:24:28) to a working page. One fix round after it.
- The AI also fixed the header's "as of" line itself before reporting done.
- Markets reuses widgets the FX dashboard and Equity indices already had (headline rates, charts, tables,
  news), so it is a new page built from existing parts.

### Cloud thread "Finish ds-playground before Christmas" (kept separate)

Timed from my message to the reply with the result. Includes the AI waiting on a usage limit and on my
push, so it is not comparable minute for minute with the Mac sessions.

| Time | Ask | Minutes | Result |
|---|---|---|---|
| 08:49–09:03 | Input and select border more subtle; labels (then field text) one level smaller, before/after first | 14 (two choices of mine in between) | PR #13 |
| 11:04–12:44 | Remove the State dropdown; build the latest Watchlist in Figma | 100, of which about 78 usage-limit wait, plus waiting for my push | PR #14, Figma 131:2154 |
| 14:20–14:23 | Glow background mockup in Figma | 3 | Figma 134:2420 |
| 14:24–14:26 | Widgets semi-transparent like the example | 2 | Figma |
| 14:29–14:31 | 3-dot menu on the 4 overview widgets | 2 | Figma |
| 14:31–14:33 | Table: smaller tag (new size), 12px tag–logo gap, 30px logos | 2 | Figma |
| 14:35–14:52 | Glow theme in code + every Figma change in code | 17 | PR #14 |
| 14:54–14:56 | Overview 3/3/3/3 (my pick on a card) | 2 | PR #14 + Figma |

The 8 asks from 11:04 on: 2 + 1 + 1 + 1 + 1 + 1 + 1 = 8 changes in 128 min wall clock, about 50 min
without the usage-limit wait. PR #13 (the first row) ran in parallel with Mac session 1.

### Derived numbers (my arithmetic, check before using)

- Watchlist from rules alone: 8 min to a usable first pass. Markets (16 Dec): about 8½ min, one fix round.
- Refining it to my standard: about 155 min for 33 asks, about 4.7 min per ask.
- Session 2: about 15 min per ask, but the asks were bigger (two screens, a brand).
- Usage limits cost about 65 min (Mac, maybe another 54) and about 78 min (cloud) on 15 Dec: a real cost of the workflow.
