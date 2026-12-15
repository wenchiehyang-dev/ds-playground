// Prototype registry: every screen in src/prototypes is listed here once.
// The viewer (src/App.tsx) builds the picker and the URLs from this list:
//   #/<slug>             the prototype
//   #/<slug>/<variant>   one of its variants (e.g. a loading or error state)
//   ...?brand=b          the same, in Brand B
//   ...?theme=light      the same, in light (overrides defaultTheme; screens open in dark by default)
import type { ComponentType } from 'react';
import { ExampleSignIn } from './ExampleSignIn/ExampleSignIn';
import { FxDashboard } from './FxDashboard/FxDashboard';
import { FxDashboardEmpty, FxDashboardError, FxDashboardLoading } from './FxDashboard/variants';
import { FxDashboardV3 } from './FxDashboardV3/FxDashboardV3';
import { FxDashboardV3Empty, FxDashboardV3Error, FxDashboardV3Loading } from './FxDashboardV3/variants';
import { MarketDashboard } from './MarketDashboard/MarketDashboard';
import { MarketDashboardEmpty, MarketDashboardError, MarketDashboardLoading } from './MarketDashboard/variants';
import { NotificationSettings } from './NotificationSettings/NotificationSettings';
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
    slug: 'example-sign-in',
    name: 'Example sign-in',
    description: 'The reference pattern for new prototypes: a card with fields and one action.',
    component: ExampleSignIn,
  },
  {
    slug: 'notification-settings',
    name: 'Notification settings',
    description: 'Price alert channels and a threshold, under Alerts / Account tabs.',
    component: NotificationSettings,
  },
  {
    slug: 'market-dashboard',
    name: 'Market dashboard',
    description: 'Live ECB euro rates: KPIs, chart, table, sparklines, converter and a mocked AI chat.',
    component: MarketDashboard,
    defaultTheme: 'dark',
    variants: [
      { slug: 'loading', name: 'Loading', component: MarketDashboardLoading },
      { slug: 'error', name: 'Error', component: MarketDashboardError },
      { slug: 'empty', name: 'Empty', component: MarketDashboardEmpty },
    ],
  },
  {
    slug: 'fx-dashboard',
    name: 'FX dashboard',
    description: 'ECB euro rates: 4 KPIs, EUR/USD chart, sortable table, sparklines, converter and a mocked AI chat.',
    component: FxDashboard,
    variants: [
      { slug: 'loading', name: 'Loading', component: FxDashboardLoading },
      { slug: 'error', name: 'Error', component: FxDashboardError },
      { slug: 'empty', name: 'Empty', component: FxDashboardEmpty },
    ],
  },
  {
    slug: 'fx-dashboard-v3',
    name: 'FX dashboard v3 (Evenrate)',
    description: 'Rebuild of the hand-adjusted Figma v3: flat frame, pair picker, chart, bond spreads, rates, movers, fixings, assistant.',
    component: FxDashboardV3,
    variants: [
      { slug: 'loading', name: 'Loading', component: FxDashboardV3Loading },
      { slug: 'error', name: 'Error', component: FxDashboardV3Error },
      { slug: 'empty', name: 'Empty', component: FxDashboardV3Empty },
    ],
  },
  {
    slug: 'watchlist',
    name: 'Watchlist (Evenrate)',
    description: 'Watched European stocks and indices, biggest move today first, with price alerts and how close each is (sample prices).',
    component: Watchlist,
    variants: [
      { slug: 'loading', name: 'Loading', component: WatchlistLoading },
      { slug: 'error', name: 'Error', component: WatchlistError },
      { slug: 'empty', name: 'Empty', component: WatchlistEmpty },
    ],
  },
];
