import { WatchlistView } from './Watchlist';

// Fixed data states for review in the viewer (#/watchlist/<variant>). No fetching.
const noop = () => {};

export const WatchlistLoading = () => <WatchlistView state={{ status: 'loading' }} onRetry={noop} />;
export const WatchlistError = () => (
  <WatchlistView state={{ status: 'error', message: 'The ECB rates service did not answer. Check your connection and try again.' }} onRetry={noop} />
);
export const WatchlistEmpty = () => <WatchlistView state={{ status: 'empty' }} onRetry={noop} />;
