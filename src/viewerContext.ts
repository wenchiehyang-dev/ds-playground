import { createContext, type ReactNode } from 'react';

/**
 * Set by the prototype viewer (App).
 * - `controls`: the viewer's fields (brand, theme) laid out for a narrow column.
 * - `dock`: hides the viewer's top bar while a screen shows the controls itself; returns the undo.
 * - `current`: the slug of the prototype on screen.
 * - `open`: shows another prototype, keeping the brand and theme (a screen's navigation links call it).
 */
export type ViewerContextValue = {
  controls: ReactNode;
  dock: () => () => void;
  current: string;
  open: (slug: string) => void;
};

export const ViewerContext = createContext<ViewerContextValue | null>(null);
