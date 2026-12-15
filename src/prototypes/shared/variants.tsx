import type { ComponentType } from 'react';
import type { Loadable } from './fxData';

// Loading, error and empty variants for any screen whose view takes { state, onRetry }: #/<slug>/<variant>.

export type StateView<T> = ComponentType<{ state: Loadable<T>; onRetry: () => void }>;

const noop = () => {};

export function stateVariants<T>(View: StateView<T>, errorMessage = 'The market data service did not answer. Check your connection and try again.') {
  return [
    { slug: 'loading', name: 'Loading', component: () => <View state={{ status: 'loading' }} onRetry={noop} /> },
    { slug: 'error', name: 'Error', component: () => <View state={{ status: 'error', message: errorMessage }} onRetry={noop} /> },
    { slug: 'empty', name: 'Empty', component: () => <View state={{ status: 'empty' }} onRetry={noop} /> },
  ];
}
