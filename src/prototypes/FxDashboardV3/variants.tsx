import { FxDashboardV3View } from './FxDashboardV3';

// Fixed data states for review in the viewer (#/fx-dashboard-v3/<variant>). No fetching.
const noop = () => {};

export const FxDashboardV3Loading = () => <FxDashboardV3View state={{ status: 'loading' }} onRetry={noop} />;
export const FxDashboardV3Error = () => (
  <FxDashboardV3View state={{ status: 'error', message: 'The ECB rates service did not answer. Check your connection and try again.' }} onRetry={noop} />
);
export const FxDashboardV3Empty = () => <FxDashboardV3View state={{ status: 'empty' }} onRetry={noop} />;
