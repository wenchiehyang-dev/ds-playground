import type { ReactNode } from 'react';
import * as RadixTabs from '@radix-ui/react-tabs';
import styles from './Tabs.module.css';

export type TabItem = {
  value: string;
  label: string;
  content: ReactNode;
};

export type TabsProps = {
  items: TabItem[];
  /** Which tab is open first. Defaults to the first item. */
  defaultValue?: string;
  /** Screen-reader name for the tab list, e.g. "Account settings". */
  'aria-label'?: string;
};

// Radix handles the hard parts: arrow-key navigation, focus, and ARIA roles.
export function Tabs({ items, defaultValue, 'aria-label': ariaLabel }: TabsProps) {
  return (
    <RadixTabs.Root className={styles.root} defaultValue={defaultValue ?? items[0]?.value}>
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
