Build a data-dense market data dashboard screen as a new prototype.

DATA
- Use the Frankfurter API (no API key). Read https://frankfurter.dev first to find the correct endpoints.
- Base currency EUR. Currencies: USD, GBP, CHF, JPY, CNY, SEK, NOK, PLN.
- Put all data fetching and calculations in a separate data.ts file in the prototype folder. Components only receive props, so I can see how data flows into the UI.
- Every widget needs loading, error and empty states.

LAYOUT (desktop, 1440px wide)
- Left ~75%: dashboard grid with these widgets:
  1. KPI tiles: EUR/USD, EUR/GBP, EUR/CHF, EUR/JPY, each with today's rate and change vs. the previous day (absolute and %)
  2. Line chart: EUR/USD over the last 90 days, with a 30/90/365-day switch
  3. Table: all 8 currencies with rate, 1-day change %, 30-day change %, 30-day high and low, sortable
  4. Small sparkline charts: 30-day trend for each currency
  5. Currency converter: amount field + from/to currency
- Right ~25%: an AI chat panel, full height. It's a UI mock only: no real AI calls. Show 2-3 example messages and canned answers that use the real numbers on screen (e.g. "EUR/CHF is down 0.4% today").

RULES
- Follow CLAUDE.md. Use only existing components and tokens.
- Numbers: up = positive, down = negative. Use consistent decimals (4 for FX rates, 2 for %).

BEFORE YOU WRITE ANY CODE
Reply with a plan and wait for my OK:
1. Which existing components you'll use for each widget
2. Which components or tokens are missing (e.g. table, chart, heading, up/down colors), and for each one whether you propose adding it to the design system (src/components, with story and docs) or keeping it local to this prototype
3. Which chart approach you'd use and why
4. The Frankfurter endpoints you'll call

When done: run lint and typecheck, call stories-preview, and summarize what is real data, what is mocked, and what you added to the design system.
