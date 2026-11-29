import { MarketDashboardView } from './MarketDashboard';

// Fixed states for the prototype viewer (no network). Registered in src/prototypes/index.ts.
const noop = () => {};

export function MarketDashboardLoading() {
  return <MarketDashboardView state={{ status: 'loading' }} onRetry={noop} />;
}

export function MarketDashboardError() {
  return <MarketDashboardView state={{ status: 'error', message: 'Request failed (503)' }} onRetry={noop} />;
}

export function MarketDashboardEmpty() {
  return <MarketDashboardView state={{ status: 'empty' }} onRetry={noop} />;
}
