import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Tag.module.css';

export type TagCategory = 1 | 2 | 3 | 4 | 5;

export type TagProps = HTMLAttributes<HTMLSpanElement> & {
  /** The identifier, e.g. a ticker ("ASML"), a pair ("EUR/USD") or a contract code ("FESX H7"). */
  children: ReactNode;
  /**
   * Tints the tag with categorical color 1–5 (`--color-dataviz-category-N`), to tell kinds apart at a glance,
   * e.g. one per asset class. Use the same number the kind has everywhere else (its `RingChart` part).
   * Leave out for a neutral tag.
   */
  category?: TagCategory;
  /** md (default): 25px high in compact, for a tag on its own (a widget header). sm: 19px, for table rows next to a `SymbolLogo`. */
  size?: 'md' | 'sm';
};

/**
 * An identifier set apart from running text: a ticker, a currency pair, a contract code.
 * Data XS (Roboto Mono), medium, with room around the text (`size` md or the tighter sm), on a background with no border and `--radius-control`
 * corners (Brand A soft, Brand B sharp). Neutral: the text color at 12%; with `category`, that categorical color
 * at 32% over `--color-surface-raised`. Both stand out from the page in every theme; the text stays `--color-text-default`.
 * Not clickable, and not a status: use `Badge` for "Near", "Triggered" or "Beta". Put a `SymbolLogo` before it when the row has room.
 */
export function Tag({ category, size = 'md', className, ...rest }: TagProps) {
  return (
    <span
      className={[styles.tag, size === 'sm' ? styles.sm : '', category ? styles[`category${category}`] : '', className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
