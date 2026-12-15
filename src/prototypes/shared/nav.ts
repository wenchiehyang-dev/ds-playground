// The product's navigation, shared by every screen. Each item's `value` is the slug of the prototype it opens
// (src/prototypes/index.ts), so the left nav and the top bar are how a reviewer moves between prototypes.
// Kept to the four screens that exist (Wen, 15 Dec 2026): the left nav lists the dashboards; the top bar has
// Markets (the dashboards: it opens Euro FX rates and stays current on both market dashboards), Watchlist and News.
import { ChartCandlestick, Euro, Star } from 'lucide-react';
import type { SideNavItem, TopNavLink } from 'ds-playground';

export const NAV: SideNavItem[] = [
  { value: 'fx-dashboard-v3', label: 'Euro FX rates', icon: Euro },
  { value: 'equity-indices', label: 'Equity indices', icon: ChartCandlestick },
  { value: 'watchlist', label: 'My watchlist', icon: Star },
];

export const LINKS: TopNavLink[] = [
  { value: 'markets', label: 'Markets' },
  { value: 'watchlist', label: 'Watchlist' },
  { value: 'news', label: 'News' },
];

/** The prototype a top bar link opens. */
export const LINK_TARGET: Record<string, string> = { markets: 'fx-dashboard-v3', watchlist: 'watchlist', news: 'news' };

/** The top bar link that is current on a screen. */
export const linkFor = (page: string) => (page === 'fx-dashboard-v3' || page === 'equity-indices' ? 'markets' : page);
