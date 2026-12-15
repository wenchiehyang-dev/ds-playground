import { useBrand } from './useBrand';
import styles from './shared.module.css';

// The product's name and logo per brand. Colors stay token-only: both marks are drawn in currentColor, and only the
// name and the shape change with data-brand. The brand is read from <html data-brand> (set by the viewer, or by
// Storybook's toolbar), so the logo follows the Brand picker without a prop.
//   a = Evenrate:   the "spread mark", two bars (a long and a short one), lowercase wordmark, soft brand.
//   b = Northcurve: a curve rising to the top right inside a square frame, sharp corners like the brand's 4px radius.

/** Mark and wordmark, for the SideNav header. */
export function Logo() {
  const brand = useBrand();
  return (
    <span className={styles.logo}>
      <LogoMark />
      <span className={brand === 'b' ? styles.logoWordB : styles.logoWord}>{brand === 'b' ? 'northcurve' : 'evenrate'}</span>
    </span>
  );
}

/** The mark alone: the collapsed nav's expand button shows it. */
export function LogoMark() {
  const brand = useBrand();
  if (brand === 'b') {
    return (
      <svg className={styles.logoMark} viewBox="0 0 20 20" aria-hidden="true">
        {/* Square frame open at the top right, where the curve leaves it. */}
        <path d="M11 1.5H1.5v17h17V9" className={styles.logoStroke} />
        {/* The curve: flat at first, then rising north. */}
        <path d="M5 14.5c4.5 0 7.5-2.5 9-9" className={styles.logoStroke} />
        <rect x="12" y="1" width="5" height="5" />
      </svg>
    );
  }
  return (
    <svg className={styles.logoMark} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="1" y="4" width="18" height="4.5" rx="1.25" />
      <rect x="1" y="11.5" width="12" height="4.5" rx="1.25" />
    </svg>
  );
}
