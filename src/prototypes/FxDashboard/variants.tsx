import { FxDashboardView } from './FxDashboard';

// Fixed states for the prototype viewer (no network). Registered in src/prototypes/index.ts.
const noop = () => {};

export function FxDashboardLoading() {
  return <FxDashboardView state={{ status: 'loading' }} onRetry={noop} />;
}

export function FxDashboardError() {
  return <FxDashboardView state={{ status: 'error', message: 'The rates service answered 503.' }} onRetry={noop} />;
}

export function FxDashboardEmpty() {
  return <FxDashboardView state={{ status: 'empty' }} onRetry={noop} />;
}
