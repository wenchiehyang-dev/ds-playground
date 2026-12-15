import { useState } from 'react';
import { Flag, type FlagCountry } from '../Flag/Flag';
import { iconProps, type IconComponent } from '../icons';
import styles from './SymbolLogo.module.css';

export type SymbolLogoProps = {
  /** The symbol, e.g. "ASML" or "EUR/USD". The fallback mark shows its first letters (see `text`). */
  symbol: string;
  /**
   * URL of the issuer's logo (a square SVG or PNG), shown on a white plate so its own colors read in both themes.
   * Use only marks you are licensed to show. If it fails to load, the monogram shows instead.
   */
  src?: string;
  /** Flags instead of a logo: one for a country or region (an index, a government bond), two for a currency pair. */
  flags?: [FlagCountry] | [FlagCountry, FlagCountry];
  /** A lucide icon instead of a logo, for instruments with no issuer, e.g. a commodity (`Droplet` for crude oil). */
  icon?: IconComponent;
  /** Up to 2 characters shown instead of the symbol's first letters, e.g. "₿". */
  text?: string;
  /**
   * Accessible name, e.g. "ASML Holding". Leave out when the name or symbol is written next to the logo:
   * it is then decorative.
   */
  label?: string;
  /** md (default): 24px, like `Flag`, for lists and widget headers. lg: 30px, for table rows next to a small `Tag`. */
  size?: 'md' | 'lg';
  className?: string;
};

/** First letters of the symbol: "EUR/USD" → "EU", "ASML" → "AS". */
function monogram(symbol: string) {
  return symbol.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
}

/**
 * The mark of an instrument in a list row, a 24px circle (30px with `size="lg"`) with the same size and
 * `--color-border-control` ring as `Flag`. In order of preference it shows the issuer's logo (`src`), flags (`flags`: a country, or a currency
 * pair as two overlapping flags), an icon (`icon`, e.g. for a commodity) or a monogram in Label XS semibold on
 * `--color-surface-subtle`. The design system ships no logos: they are third-party trademarks, passed in per screen.
 */
export function SymbolLogo({ symbol, src, flags, icon: Icon, text, label, size = 'md', className }: SymbolLogoProps) {
  const [failed, setFailed] = useState<string | undefined>(undefined);
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  const cls = (...c: (string | undefined)[]) => [...c, size === 'lg' ? styles.lg : undefined, className].filter(Boolean).join(' ');

  if (src && failed !== src) {
    return (
      <span className={cls(styles.logo, styles.plate)} {...a11y}>
        <img className={styles.image} src={src} alt="" onError={() => setFailed(src)} />
      </span>
    );
  }
  if (flags?.length === 1) return <Flag country={flags[0]} className={cls()} {...(label ? { label } : {})} />;
  if (flags?.length === 2) {
    return (
      <span className={cls(styles.pair)} {...a11y}>
        <Flag country={flags[0]} className={styles.base} />
        <Flag country={flags[1]} className={styles.quote} />
      </span>
    );
  }
  return (
    <span className={cls(styles.logo)} {...a11y}>
      {Icon ? <Icon {...iconProps} /> : (text ?? monogram(symbol)).slice(0, 2)}
    </span>
  );
}
