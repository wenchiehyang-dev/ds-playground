# Pitch numbers: by hand vs AI workflow

One page for the demo slide "current way + time" vs "this workflow + time". Numbers as of 16 Dec 2026, 12:41.
Raw data: [time-log.md](time-log.md) (15 Dec sessions) and the [case study log](README.md) (earlier versions).

Labels: **[stated]** = from my own logs, session reports or estimates. **[checked]** = matched against
commit, PR or message timestamps on 15 Dec 2026. **[inferred]** = arithmetic or judgment, not measured.

**Message: the designer sets the quality once; AI carries it to every next screen.**
**The main gain is a screen that works, not only time saved.** By hand I end with a picture of the screen;
with the AI workflow I end with a working, clickable screen on the real components.

## Three numbers for the slide

1. **About 6 h vs about 2.7 h** for a Watchlist-level screen at my standard. By hand in Figma gives static
   frames [stated estimate, 16 Dec]; the AI workflow gives a coded screen that runs, in both brands and
   light/dark (163 min, 34 asks) [stated, Mac session transcript].
2. **About 8 min** to a first version that already works, on two new screens: Watchlist (15 Dec, 0
   corrections) and the Markets home page (16 Dec, about 8½ min, one fix round). [stated; Mac session
   reports, commits `0d3abc6` and `f7fc589`]
3. **About 40 min** from a finished Figma design to the same screen in working code (FX dashboard v3),
   including the new components it needed. [checked: 14 Dec, my "done" in Figma 18:52 → PR #11 19:32 Berlin]

## Per screen: current way vs AI workflow

| | By hand (current way) | AI workflow (measured on Watchlist) |
|---|---|---|
| **What exists at the end** | Figma frames: a picture of the screen | **A working screen** on the real components: clickable, 2 brands × light/dark (+ Glow), loading/empty/error variants, panel collapse/resize, scroll and Tab order checked, published on GitHub Pages [checked] |
| First version | not measured | **8 min**, rules only, already clickable (Markets: about 8½ min) [stated] |
| Refining to my standard | included in the 6 h | about 155 min for 33 change asks, about 4.7 min per ask, each one live in the working screen [stated; per-ask inferred] |
| Designer time per screen | **about 6 h** [stated estimate] | **about 2.7 h** [stated] |
| Making it work | a developer builds it later (not measured here) | done; Figma to code took **about 40 min** for FX v3 (26 min of work, 14 min a usage-limit wait) [checked] |

About 3.3 h less designer time per screen, a bit under half [inferred: 6 h − 2.7 h]. Say the working
screen first and the hours second: the hours rest on one estimate and one timed screen.

## Where the quality comes from

Same AI and same components each time; what changed is the design input.

| Screen | Design input | My time | Result |
|---|---|---|---|
| FX dashboard, 1–4 Dec | Prompt only, no reference | about 4 h of prompting on 1 Dec, plus fixes on 4 Dec [stated] | "AI prototypes look really bad when they start from zero" (my verdict, 14 Dec) [stated] |
| FX dashboard v3, 7 + 14 Dec | AI drafted 3 Figma versions (about 50 min of AI time, 7 Dec); I refined v3 with AI in Figma (30+ asks) | about 4–5 h on 14 Dec [stated] | Code rebuild accepted ("looks pretty good", 14 Dec) [stated]; its decisions became rules and components (PR #12) |
| Watchlist, 15 Dec | No design; the rules and components from FX v3 | 8 min first pass, about 2.7 h in total [stated] | "alright", 0 corrections on the first pass [stated] |
| Markets home page, 16 Dec | No design; existing widgets, rules and components | about 8½ min first pass, 24 min for the whole session [stated] | One fix round (breadcrumb, title size), then pushed [stated] |

The reference screen is the designer's work; every screen after it reuses it through rules and components.

## Caveats to say out loud

1. **Small sample.** Three timed screens (FX v3, Watchlist, Markets), all market-data dashboards, one
   designer (me). Markets reuses widgets that already existed. No forms, flows or dialogs tested yet.
   Equity indices and News were built in the same session as the nav and brand work, so they have no time
   of their own.
2. **The 8 minutes depend on the day before.** The Watchlist used the rules FX v3 had just produced. A new
   kind of screen needs its own reference first; budget about 4–5 h for it. [inferred]
3. **The 6 h by hand is my estimate**, not a measurement, made by the person who built the AI workflow.
   [stated, 16 Dec]
4. **Usage limits cost real time:** about 65 min (Mac, maybe another 54) and 78 min (cloud) on 15 Dec,
   about 35 min on 14 Dec, on a personal plan. [stated; 14 Dec checked]
5. **One-time setup:** about 33 h logged on this project between 20 Nov and 15 Dec morning (tokens,
   components, AI rules, layout components, checks), including learning Git and JavaScript and planning
   this pitch. [stated, weekly log; my arithmetic]
   With an existing design system only the AI layer would be new (rules, docs the AI can read, layout
   components, checks); not measured. [inferred]
6. **Prototype code, not production code.** No claim about developer time saved.
7. **Mock data and a made-up design system.** Not yet tried on a real product's design system.

## Suggested slide wording

- **By hand:** about 6 h per screen in Figma, and the result is a picture; it works only after a developer builds it.
- **AI workflow:** about 2.7 h per screen, and the result works: clickable, both brands and themes, about 8 min to the first version (twice).
- **Footer:** I set the quality once (one reference screen, about 4–5 h); rules and components carry it to the next screen.
