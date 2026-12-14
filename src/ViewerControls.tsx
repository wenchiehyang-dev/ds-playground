import { useContext, useLayoutEffect } from 'react';
import { ViewerContext } from './viewerContext';

/**
 * The prototype viewer's controls (prototype, state, brand, theme) inside a screen: put it at the top of the
 * `SideNav` footer. While it is shown, the viewer hides its top bar, so the screen gets the whole window.
 * Not part of the design system and not part of the product: it renders nothing outside the viewer.
 */
export function ViewerControls() {
  const viewer = useContext(ViewerContext);
  const dock = viewer?.dock;
  // Layout effect: the top bar is gone before the first paint, so the screen doesn't jump.
  useLayoutEffect(() => dock?.(), [dock]);
  return viewer ? <>{viewer.controls}</> : null;
}
