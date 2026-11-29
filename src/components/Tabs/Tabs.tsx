import type { ReactNode } from 'react';
import * as RadixTabs from '@radix-ui/react-tabs';
import styles from './Tabs.module.css';

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
};

export type TabsProps = {
  /** The tabs, in order. Each has a unique `value`, a short `label` and the `content` shown when it is open. */
  items: TabItem[];
  /** Which tab is open first. Defaults to the first item. */
  defaultValue?: string;
  /** Screen-reader name for the tab list, e.g. "Account settings". */
  'aria-label'?: string;
  /** sm = dense layouts, e.g. a chart range switch in a dashboard widget. */
  size?: 'sm' | 'md';
  /** line = underline tabs (default). segmented = small pill group on a subtle track, for ranges and filters (e.g. 30D / 90D / 1Y). */
  variant?: 'line' | 'segmented';
};

/**
 * Switches between views in the same context. Arrow keys move between tabs.
 * Use for 2-5 short labels; more than that needs a different pattern.
 * Use `size="sm"` inside dense widgets, and `variant="segmented"` for short ranges or filters.
 *
 * Built on Radix, which handles arrow-key navigation, focus and ARIA roles.
 */
export function Tabs({ items, defaultValue, size = 'md', variant = 'line', 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RadixTabs.Root className={[styles.root, size === 'sm' ? styles.sm : '', variant === 'segmented' ? styles.segmented : ''].join(' ')} defaultValue={defaultValue ?? items[0]?.value}>
      <RadixTabs.List className={styles.list} aria-label={ariaLabel}>
        {items.map((item) => (
          <RadixTabs.Trigger key={item.value} value={item.value} className={styles.trigger}>
            {item.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) => (
        <RadixTabs.Content key={item.value} value={item.value} className={styles.content}>
          {item.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  );
}
