import type { HTMLAttributes } from 'react';
import styles from './Flag.module.css';

/** Countries with a flag so far: the euro area bond issuers on the FX dashboard. Add more as screens need them. */
export type FlagCountry = 'DE' | 'FR' | 'IT' | 'BE' | 'ES';

export type FlagProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** ISO 3166 alpha-2 code. */
  country: FlagCountry;
  /** Accessible name, e.g. "France". Leave out when the country name is written next to the flag: then it's decorative. */
  label?: string;
};

// National colors are fixed by each country, so they are the one place in the system with raw hex values:
// they don't follow brand or theme. Stripes are drawn in a 3x3 box: vertical tricolors use columns, horizontal rows.
const FLAGS: Record<FlagCountry, { direction: 'vertical' | 'horizontal'; stripes: { color: string; size: number }[] }> = {
  DE: { direction: 'horizontal', stripes: [{ color: '#000000', size: 1 }, { color: '#dd0000', size: 1 }, { color: '#ffce00', size: 1 }] },
  FR: { direction: 'vertical', stripes: [{ color: '#002654', size: 1 }, { color: '#ffffff', size: 1 }, { color: '#ce1126', size: 1 }] },
  IT: { direction: 'vertical', stripes: [{ color: '#009246', size: 1 }, { color: '#ffffff', size: 1 }, { color: '#ce2b37', size: 1 }] },
  BE: { direction: 'vertical', stripes: [{ color: '#000000', size: 1 }, { color: '#fdda24', size: 1 }, { color: '#ef3340', size: 1 }] },
  ES: { direction: 'horizontal', stripes: [{ color: '#aa151b', size: 0.75 }, { color: '#f1bf00', size: 1.5 }, { color: '#aa151b', size: 0.75 }] },
};

/**
 * A country flag in a 24px circle with a 1px `--color-border-control` ring, e.g. next to a government bond.
 * Simplified: stripes only, no coats of arms. Decorative unless you pass `label`.
 */
export function Flag({ country, label, className, ...rest }: FlagProps) {
  const { direction, stripes } = FLAGS[country];
  // Where each stripe starts: the sum of the stripes before it.
  const starts = stripes.map((_, i) => stripes.slice(0, i).reduce((sum, s) => sum + s.size, 0));
  return (
    <span
      className={[styles.flag, className].filter(Boolean).join(' ')}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    >
      <svg viewBox="0 0 3 3" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
        {stripes.map(({ color, size }, i) =>
          direction === 'vertical'
            ? <rect key={i} x={starts[i]} y={0} width={size} height={3} fill={color} />
            : <rect key={i} x={0} y={starts[i]} width={3} height={size} fill={color} />,
        )}
      </svg>
    </span>
  );
}
