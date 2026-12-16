# DS Playground

A made-up two-brand design system (Evenrate, Northcurve) and screens built from it with AI (Claude Code).

**Start here:** [docs/playbook.md](docs/playbook.md) explains how the workflow fits together and how to try it.

**Live site** (GitHub Pages, deployed from `main` by `.github/workflows/pages.yml`):

- Prototype viewer: https://wenchiehyang-dev.github.io/ds-playground/
- Storybook: https://wenchiehyang-dev.github.io/ds-playground/storybook/

Where the data comes from, labelled on every screen: crypto in the Watchlist is live (Coinbase's public feed, new prices every few seconds); FX rates are ECB reference rates from the public Frankfurter API (published once a working day, checked every minute); stocks, indices, futures and news are samples. No free source allows showing European stock quotes on a public site.

More: [`CLAUDE.md`](CLAUDE.md) (the rules Claude follows), [docs/case-study/](docs/case-study/README.md) (every version, its prompt and timing).
