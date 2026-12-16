// The product's navigation, shared by every screen. Each item's `value` is the slug of the prototype it opens
// (src/prototypes/index.ts), so the left nav and the top bar are how a reviewer moves between prototypes.
// Markets is a home page for every market; Euro FX rates and Equity indices sit under it (Wen, 16 Dec 2026): the
// top bar's Markets opens the home page and stays current on both, and those two pages show a breadcrumb back to it.
import { ChartCandlestick, Euro, LayoutDashboard, Star } from 'lucide-react';
import type { SideNavItem, TopNavLink } from 'ds-playground';

export const NAV: SideNavItem[] = [
  { value: 'watchlist', label: 'My watchlist', icon: Star },
  { value: 'markets', label: 'Markets', icon: LayoutDashboard },
  { value: 'fx-dashboard-v3', label: 'Euro FX rates', icon: Euro },
  { value: 'equity-indices', label: 'Equity indices', icon: ChartCandlestick },
];

export const LINKS: TopNavLink[] = [
  { value: 'markets', label: 'Markets' },
  { value: 'watchlist', label: 'Watchlist' },
  { value: 'news', label: 'News' },
];

/** The prototype a top bar link opens. */
export const LINK_TARGET: Record<string, string> = { markets: 'markets', watchlist: 'watchlist', news: 'news' };

/** Pages under a parent page, with their parent: they show a breadcrumb (Markets › Euro FX rates). */
export const PARENT: Record<string, { value: string; label: string }> = {
  'fx-dashboard-v3': { value: 'markets', label: 'Markets' },
  'equity-indices': { value: 'markets', label: 'Markets' },
};

/** The top bar link that is current on a screen: a child page marks its parent's link. */
export const linkFor = (page: string) => PARENT[page]?.value ?? page;
