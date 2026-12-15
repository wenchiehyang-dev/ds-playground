import { createContext, type ReactNode } from 'react';

/**
 * Set by the prototype viewer (App). `controls` = the viewer's fields (prototype, brand, theme) laid out for a
 * narrow column; `dock` hides the viewer's top bar while a screen shows them itself and returns the undo.
 */
export type ViewerContextValue = { controls: ReactNode; dock: () => () => void };

export const ViewerContext = createContext<ViewerContextValue | null>(null);
