import type { LucideIcon } from 'lucide-react';

/**
 * Icons come from lucide-react. Components take the icon *component* (e.g. `icon={Search}`),
 * not an element, so they can apply the rule themselves:
 * size 16, strokeWidth 1.75, color currentColor, aria-hidden when next to a text label.
 */
export type IconComponent = LucideIcon;

/** The icon rule as props, for icons placed directly in a screen: `<Bell {...iconProps} />`. */
export const iconProps = { size: 16, strokeWidth: 1.75, color: 'currentColor', 'aria-hidden': true } as const;
