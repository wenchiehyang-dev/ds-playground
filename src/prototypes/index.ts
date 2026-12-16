// Prototype registry: every screen in src/prototypes is listed here once, in the order of the product's navigation
// (shared/nav.ts).
// The viewer (src/App.tsx) builds the index page and the URLs from this list; screens link to each other by slug:
//   #/<slug>             the prototype
//   #/<slug>/<variant>   one of its variants (e.g. a loading or error state)
//   ...?brand=b          the same, in Brand B (Northcurve)
//   ...?theme=light      the same, in light (overrides defaultTheme; screens open in dark by default)
import { Markets, MarketsView } from './Markets/Markets';
import type { ComponentType } from 'react';
import { EquityIndices, EquityIndicesView } from './EquityIndices/EquityIndices';
import { FxDashboardV3 } from './FxDashboardV3/FxDashboardV3';
import { FxDashboardV3Empty, FxDashboardV3Error, FxDashboardV3Loading } from './FxDashboardV3/variants';
import { News, NewsView } from './News/News';
import { stateVariants } from './shared/variants';
import { Watchlist } from './Watchlist/Watchlist';
import { WatchlistEmpty, WatchlistError, WatchlistLoading } from './Watchlist/variants';

export type PrototypeVariant = {
  /** kebab-case, used in the URL. */
  slug: string;
  name: string;
  component: ComponentType;
};

export type Prototype = {
  /** kebab-case, used in the URL: #/<slug>. */
  slug: string;
  name: string;
  /** One line, shown on the index page. */
  description: string;
  component: ComponentType;
  /** Theme the viewer opens it in. Default: dark. Both themes must still work. */
  defaultTheme?: 'light' | 'dark';
  /** Optional fixed states worth reviewing, e.g. loading, error, empty. */
  variants?: PrototypeVariant[];
};

export const prototypes: Prototype[] = [
  {
    slug: 'markets',
    name: 'Markets',
    description: 'Home page over every market: headline rates and indices, EUR/USD and Euro Stoxx 50 charts, a short table per market leading to Euro FX rates and Equity indices, latest news (live ECB rates, sample indices and news).',
    component: Markets,
    variants: stateVariants(MarketsView, 'The rates service did not answer. Check your connection and try again.'),
  },
  {
    slug: 'fx-dashboard-v3',
    name: 'Euro FX rates',
    description: 'Rebuild of the hand-adjusted Figma v3: flat frame, pair picker, chart, bond spreads, rates, movers, fixings, assistant (live ECB rates, checked for a new fixing every minute).',
    component: FxDashboardV3,
    variants: [
      { slug: 'loading', name: 'Loading', component: FxDashboardV3Loading },
      { slug: 'error', name: 'Error', component: FxDashboardV3Error },
      { slug: 'empty', name: 'Empty', component: FxDashboardV3Empty },
    ],
  },
  {
    slug: 'equity-indices',
    name: 'Equity indices',
    description: 'European benchmarks on the FX dashboard template: index picker, chart, sectors, indices table, biggest stock moves, index facts panel (sample prices).',
    component: EquityIndices,
    variants: stateVariants(EquityIndicesView),
  },
  {
    slug: 'watchlist',
    name: 'My watchlist',
    description: 'Watched European stocks and indices, biggest move today first, with price alerts and how close each is (crypto live from Coinbase, forex ECB daily, the rest sample).',
    component: Watchlist,
    variants: [
      { slug: 'loading', name: 'Loading', component: WatchlistLoading },
      { slug: 'error', name: 'Error', component: WatchlistError },
      { slug: 'empty', name: 'Empty', component: WatchlistEmpty },
    ],
  },
  {
    slug: 'news',
    name: 'News',
    description: 'Headlines by topic with the picked story in the side panel, and the week’s economic calendar (sample stories).',
    component: News,
    variants: stateVariants(NewsView, 'The news service did not answer. Check your connection and try again.'),
  },
];
