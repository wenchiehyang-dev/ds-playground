import { useSyncExternalStore } from 'react';

// The brand on <html data-brand>, set by the viewer's Brand picker (or Storybook's toolbar): a = Evenrate,
// b = Northcurve. Only for the product's name and logo: colors come from tokens.

export type Brand = 'a' | 'b';

export const PRODUCT_NAME: Record<Brand, string> = { a: 'Evenrate', b: 'Northcurve' };

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-brand'] });
  return () => observer.disconnect();
}

/** The brand on <html data-brand>: a unless it says b. */
export function useBrand(): Brand {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.brand === 'b' ? 'b' : 'a'),
    () => 'a',
  );
}
