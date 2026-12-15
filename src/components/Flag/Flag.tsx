import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Flag.module.css';

/**
 * Flags so far: the euro area bond issuers on the FX dashboard, the EU (euro, euro area indices) and the
 * currencies on the watchlist. Add more as screens need them.
 */
export type FlagCountry = 'DE' | 'FR' | 'IT' | 'BE' | 'ES' | 'EU' | 'US' | 'GB' | 'CH' | 'JP' | 'DK';

export type FlagProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** ISO 3166 alpha-2 code. */
  country: FlagCountry;
  /** Accessible name, e.g. "France". Leave out when the country name is written next to the flag: then it's decorative. */
  label?: string;
};

// National colors are fixed by each country, so they are the one place in the system with raw hex values:
// they don't follow brand or theme. Stripes are drawn in a 3x3 box: vertical tricolors use columns, horizontal rows.
type Stripes = { direction: 'vertical' | 'horizontal'; stripes: { color: string; size: number }[] };
const STRIPES: Record<'DE' | 'FR' | 'IT' | 'BE' | 'ES', Stripes> = {
  DE: { direction: 'horizontal', stripes: [{ color: '#000000', size: 1 }, { color: '#dd0000', size: 1 }, { color: '#ffce00', size: 1 }] },
  FR: { direction: 'vertical', stripes: [{ color: '#002654', size: 1 }, { color: '#ffffff', size: 1 }, { color: '#ce1126', size: 1 }] },
  IT: { direction: 'vertical', stripes: [{ color: '#009246', size: 1 }, { color: '#ffffff', size: 1 }, { color: '#ce2b37', size: 1 }] },
  BE: { direction: 'vertical', stripes: [{ color: '#000000', size: 1 }, { color: '#fdda24', size: 1 }, { color: '#ef3340', size: 1 }] },
  ES: { direction: 'horizontal', stripes: [{ color: '#aa151b', size: 0.75 }, { color: '#f1bf00', size: 1.5 }, { color: '#aa151b', size: 0.75 }] },
};

// Flags with shapes, drawn in a 24x24 box and simplified to what still reads at 24px:
// the US flag without its stars, the Union Flag without the counterchange, the EU stars as dots.
const SHAPES: Record<Exclude<FlagCountry, keyof typeof STRIPES>, ReactNode> = {
  EU: (
    <>
      <rect width="24" height="24" fill="#003399" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return <circle key={i} cx={12 + 7 * Math.sin(a)} cy={12 - 7 * Math.cos(a)} r="1.15" fill="#ffcc00" />;
      })}
    </>
  ),
  US: (
    <>
      <rect width="24" height="24" fill="#ffffff" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} y={(i * 2 * 24) / 13} width="24" height={24 / 13} fill="#b22234" />
      ))}
      <rect width="11" height={(7 * 24) / 13} fill="#3c3b6e" />
    </>
  ),
  GB: (
    <>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#ffffff" strokeWidth="4.5" />
      <path d="M0 0L24 24M24 0L0 24" stroke="#c8102e" strokeWidth="1.5" />
      <path d="M12 0V24M0 12H24" stroke="#ffffff" strokeWidth="7" />
      <path d="M12 0V24M0 12H24" stroke="#c8102e" strokeWidth="4" />
    </>
  ),
  CH: (
    <>
      <rect width="24" height="24" fill="#da291c" />
      <rect x="10" y="5" width="4" height="14" fill="#ffffff" />
      <rect x="5" y="10" width="14" height="4" fill="#ffffff" />
    </>
  ),
  JP: (
    <>
      <rect width="24" height="24" fill="#ffffff" />
      <circle cx="12" cy="12" r="6.5" fill="#bc002d" />
    </>
  ),
  DK: (
    <>
      <rect width="24" height="24" fill="#c8102e" />
      <path d="M9 0V24M0 12H24" stroke="#ffffff" strokeWidth="3.5" />
    </>
  ),
};

function draw(country: FlagCountry): ReactNode {
  if (!(country in STRIPES)) return SHAPES[country as keyof typeof SHAPES];
  const { direction, stripes } = STRIPES[country as keyof typeof STRIPES];
  const total = stripes.reduce((sum, st) => sum + st.size, 0);
  // Where each stripe starts: the sum of the stripes before it, scaled to the 24px box.
  const starts = stripes.map((_, i) => (stripes.slice(0, i).reduce((sum, st) => sum + st.size, 0) / total) * 24);
  return stripes.map(({ color, size }, i) =>
    direction === 'vertical'
      ? <rect key={i} x={starts[i]} y={0} width={(size / total) * 24} height={24} fill={color} />
      : <rect key={i} x={0} y={starts[i]} width={24} height={(size / total) * 24} fill={color} />,
  );
}

/**
 * A country flag in a 24px circle with a 1px `--color-border-control` ring, e.g. next to a government bond.
 * Simplified so it reads at 24px: no coats of arms or stars. Decorative unless you pass `label`.
 */
export function Flag({ country, label, className, ...rest }: FlagProps) {
  return (
    <span
      className={[styles.flag, className].filter(Boolean).join(' ')}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    >
      <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
        {draw(country)}
      </svg>
    </span>
  );
}
