# Pitch numbers: by hand vs AI workflow

One page for the demo slide "current way + time" vs "this workflow + time". Numbers as of 15 Dec 2026.
Raw data: [time-log.md](time-log.md) (15 Dec sessions) and the [case study log](README.md) (earlier versions).

Labels: **[stated]** = from my own logs or session reports. **[checked]** = matched against commit, PR or
message timestamps on 15 Dec 2026. **[inferred]** = arithmetic or judgment, not measured.

**Message: the designer sets the quality once; AI carries it to every next screen.**

## Three numbers for the slide

1. **8 min** to a usable first version of a new screen (Watchlist) from the written rules alone, with
   0 corrections. [stated; commit `0d3abc6`]
2. **About 2.7 h** (163 min, 34 asks) from that first prompt to a screen at my standard, already in code.
   By hand in Figma, the same screen takes me **[pending: my estimate]**.
   [stated, Mac session transcript]
3. **About 40 min** from a finished Figma design to the same screen in code (FX dashboard v3), including
   the new components it needed. [checked: 14 Dec, my "done" in Figma 18:52 → PR #11 19:32 Berlin]

## Per screen: current way vs AI workflow

| | By hand (current way) | AI workflow (measured on Watchlist) |
|---|---|---|
| First usable version | not measured | **8 min**, rules only [stated] |
| Refining to my standard | **[pending]** in Figma | about 155 min for 33 change asks, about 4.7 min per ask [stated; per-ask inferred] |
| Designer time per screen | **[pending]** | **about 2.7 h** [stated] |
| What exists at the end | Figma frames | A coded screen on the real components: 2 brands × light/dark (+ Glow), loading/empty/error variants, panel collapse/resize, scroll and Tab order checked, published on GitHub Pages [checked] |
| Design to code | a developer builds it later (not measured here) | **about 40 min** for FX v3; about 26 min of it was work, 14 min a usage-limit wait [checked] |

## Where the quality comes from

Same AI and same components each time; what changed is the design input.

| Screen | Design input | My time | Result |
|---|---|---|---|
| FX dashboard, 1–4 Dec | Prompt only, no reference | about 4 h of prompting on 1 Dec, plus fixes on 4 Dec [stated] | "AI prototypes look really bad when they start from zero" (my verdict, 14 Dec) [stated] |
| FX dashboard v3, 7 + 14 Dec | AI drafted 3 Figma versions (about 50 min of AI time, 7 Dec); I refined v3 with AI in Figma (30+ asks) | about 4–5 h on 14 Dec [stated] | Code rebuild accepted ("looks pretty good", 14 Dec) [stated]; its decisions became rules and components (PR #12) |
| Watchlist, 15 Dec | No design; the rules and components from FX v3 | 8 min first pass, about 2.7 h in total [stated] | "alright", 0 corrections on the first pass [stated] |

The reference screen is the designer's work; every screen after it reuses it through rules and components.

## Caveats to say out loud

1. **Small sample.** Two timed screens, both market-data dashboards, one designer (me). No forms, flows or
   dialogs tested yet. Equity indices and News were built in the same session as the nav and brand work,
   so they have no time of their own.
2. **The 8 minutes depend on the day before.** The Watchlist used the rules FX v3 had just produced. A new
   kind of screen needs its own reference first; budget about 4–5 h for it. [inferred]
3. **The by-hand number is an estimate**, not a measurement. [pending]
4. **Usage limits cost real time:** about 65 min (Mac) and 78 min (cloud) on 15 Dec, about 35 min on 14 Dec,
   on a personal plan. [stated; 14 Dec checked]
5. **One-time setup:** about 33 h logged on this project between 20 Nov and 15 Dec morning (tokens,
   components, AI rules, layout components, checks), including learning Git and JavaScript and planning
   this pitch. [stated, weekly log; my arithmetic]
   With an existing design system only the AI layer would be new (rules, docs the AI can read, layout
   components, checks); not measured. [inferred]
6. **Prototype code, not production code.** No claim about developer time saved.
7. **Mock data and a made-up design system.** Not yet tried on a real product's design system.

## Suggested slide wording

- **By hand:** [pending] per screen in Figma; code comes later, from a developer.
- **AI workflow:** 8 min to a first version, about 2.7 h to my standard, already coded in both brands and themes.
- **Footer:** I set the quality once (one reference screen, about 4–5 h); rules and components carry it to the next screen.
