// Data for the multi-asset watchlist: stocks, indices, futures, forex and crypto. Static sample values, not live:
// no market data feed is wired up (the ECB API only has euro reference rates). Prices are illustrative, as of the
// close on Mon 14 Dec 2026; 30-day paths come from a fixed seed so every review shows the same screen. The news
// headlines are made-up samples from a fictional desk, and the summary is written from these numbers (no AI call).
import { useMemo } from 'react';
import { Coins, Droplet } from 'lucide-react';
import type { ChartPoint, SymbolLogoProps } from 'ds-playground';
import asmlLogo from '../../assets/logos/asml.svg';
import lvmhLogo from '../../assets/logos/lvmh.svg';
import siemensLogo from '../../assets/logos/siemens.svg';
import allianzLogo from '../../assets/logos/allianz.svg';
import sapLogo from '../../assets/logos/sap.svg';
import bitcoinLogo from '../../assets/logos/bitcoin.svg';
import ethereumLogo from '../../assets/logos/ethereum.svg';
import type { Loadable } from '../FxDashboard/data';

/** Within this distance of its level (in %), an alert counts as near. */
export const NEAR_PCT = 0.5;
export const AS_OF = 'Sample prices · close 14 Dec 2026, 17:30 CET';
export const NEXT_OPEN = 'Tue 15 Dec, 09:00 CET';

/** What SymbolLogo shows for a symbol, besides the symbol itself. */
export type Logo = Pick<SymbolLogoProps, 'src' | 'flags' | 'icon'>;

export type Kind = 'stock' | 'index' | 'future' | 'forex' | 'crypto';
/**
 * Table group order, names and categorical color (1–5, `--color-dataviz-category-N`): fixed per kind, so a kind's
 * tag tint and its slice in the distribution ring always match.
 */
export const KINDS: { kind: Kind; label: string; category: 1 | 2 | 3 | 4 | 5 }[] = [
  { kind: 'stock', label: 'Stocks', category: 1 },
  { kind: 'index', label: 'Indices', category: 4 },
  { kind: 'future', label: 'Futures', category: 2 },
  { kind: 'forex', label: 'Forex', category: 3 },
  { kind: 'crypto', label: 'Crypto', category: 5 },
];
export const kindLabel = (k: Kind) => KINDS.find((x) => x.kind === k)!.label;
export const kindCategory = (k: Kind) => KINDS.find((x) => x.kind === k)!.category;

type Sample = {
  symbol: string;
  name: string;
  kind: Kind;
  /** Where it trades and in what, e.g. "Euronext Amsterdam · EUR". */
  venue: string;
  /** The logo: the issuer's mark where one is licensed (src/assets/logos), else flags or an icon; none = monogram. */
  logo?: Logo;
  close: number;
  previous: number;
  change30dPct: number;
  /** Session volume (shares or contracts; 24h coins for crypto). None for indices and spot forex. */
  volume?: number;
  alert?: { side: 'above' | 'below'; level: number };
};

const WATCHED: Sample[] = [
  // Stocks
  { symbol: 'ASML', name: 'ASML Holding', kind: 'stock', venue: 'Euronext Amsterdam · EUR', logo: { src: asmlLogo }, close: 642.3, previous: 627.1, change30dPct: 6.8, volume: 1_240_000, alert: { side: 'above', level: 645 } },
  { symbol: 'MC', name: 'LVMH', kind: 'stock', venue: 'Euronext Paris · EUR', logo: { src: lvmhLogo }, close: 588.4, previous: 601.9, change30dPct: -7.5, volume: 612_000, alert: { side: 'below', level: 590 } },
  { symbol: 'SIE', name: 'Siemens', kind: 'stock', venue: 'Xetra · EUR', logo: { src: siemensLogo }, close: 188.4, previous: 192.06, change30dPct: 1.2, volume: 1_430_000 },
  { symbol: 'NOVO B', name: 'Novo Nordisk', kind: 'stock', venue: 'Nasdaq Copenhagen · DKK', close: 412.5, previous: 405.8, change30dPct: -9.4, volume: 3_210_000, alert: { side: 'above', level: 450 } },
  { symbol: 'SAP', name: 'SAP', kind: 'stock', venue: 'Xetra · EUR', logo: { src: sapLogo }, close: 231.85, previous: 233.2, change30dPct: -3.1, volume: 1_870_000, alert: { side: 'below', level: 230 } },
  { symbol: 'ALV', name: 'Allianz', kind: 'stock', venue: 'Xetra · EUR', logo: { src: allianzLogo }, close: 318.7, previous: 319.9, change30dPct: 0.9, volume: 540_000, alert: { side: 'below', level: 317.5 } },
  // Indices
  { symbol: 'SX5E', name: 'Euro Stoxx 50', kind: 'index', venue: 'Stoxx · points', logo: { flags: ['EU'] }, close: 5184.32, previous: 5201.1, change30dPct: 1.8, alert: { side: 'below', level: 5150 } },
  { symbol: 'DAX', name: 'DAX', kind: 'index', venue: 'Deutsche Börse · points', logo: { flags: ['DE'] }, close: 20412.88, previous: 20355.4, change30dPct: 2.3 },
  { symbol: 'PX1', name: 'CAC 40', kind: 'index', venue: 'Euronext Paris · points', logo: { flags: ['FR'] }, close: 7428.15, previous: 7461.9, change30dPct: -0.9 },
  // Futures
  { symbol: 'FESX H7', name: 'Euro Stoxx 50 future', kind: 'future', venue: 'Eurex · Mar 2027', logo: { flags: ['EU'] }, close: 5221, previous: 5238, change30dPct: 1.9, volume: 1_120_000 },
  { symbol: 'FGBL H7', name: 'Euro-Bund future', kind: 'future', venue: 'Eurex · Mar 2027', logo: { flags: ['DE'] }, close: 131.42, previous: 131.1, change30dPct: 0.6, volume: 812_000, alert: { side: 'above', level: 132 } },
  { symbol: 'BRN G7', name: 'Brent crude', kind: 'future', venue: 'ICE · Feb 2027 · USD', logo: { icon: Droplet }, close: 71.84, previous: 73.02, change30dPct: -4.8, volume: 245_000 },
  { symbol: 'GC G7', name: 'Gold', kind: 'future', venue: 'Comex · Feb 2027 · USD', logo: { icon: Coins }, close: 2687.4, previous: 2671.2, change30dPct: 3.4, volume: 198_000, alert: { side: 'above', level: 2700 } },
  // Forex (spot, 4 decimals)
  { symbol: 'EUR/USD', name: 'Euro / US dollar', kind: 'forex', venue: 'Spot', logo: { flags: ['EU', 'US'] }, close: 1.0754, previous: 1.082, change30dPct: -2.7, alert: { side: 'above', level: 1.079 } },
  { symbol: 'EUR/GBP', name: 'Euro / British pound', kind: 'forex', venue: 'Spot', logo: { flags: ['EU', 'GB'] }, close: 0.8354, previous: 0.8351, change30dPct: -0.03, alert: { side: 'below', level: 0.837 } },
  { symbol: 'EUR/CHF', name: 'Euro / Swiss franc', kind: 'forex', venue: 'Spot', logo: { flags: ['EU', 'CH'] }, close: 0.9306, previous: 0.9297, change30dPct: 0.43 },
  { symbol: 'USD/JPY', name: 'US dollar / Japanese yen', kind: 'forex', venue: 'Spot', logo: { flags: ['US', 'JP'] }, close: 151.84, previous: 152.62, change30dPct: -1.1 },
  // Crypto (24h volume in coins)
  { symbol: 'BTC/EUR', name: 'Bitcoin', kind: 'crypto', venue: '24h · EUR', logo: { src: bitcoinLogo }, close: 92415, previous: 89880, change30dPct: 11.4, volume: 18_400, alert: { side: 'above', level: 95000 } },
  { symbol: 'ETH/EUR', name: 'Ether', kind: 'crypto', venue: '24h · EUR', logo: { src: ethereumLogo }, close: 3612.4, previous: 3570.1, change30dPct: 7.9, volume: 241_000 },
];

export type AlertStatus = 'triggered' | 'near' | 'far';

export type Alert = {
  side: 'above' | 'below';
  level: number;
  /** How far the price still has to move to reach the level, in % of the price. 0 once triggered. */
  distancePct: number;
  status: AlertStatus;
};

export type WatchRow = {
  symbol: string;
  name: string;
  kind: Kind;
  venue: string;
  logo?: Logo;
  /** Decimals for prices and levels: 4 for forex, 2 for everything else. */
  decimals: number;
  price: number;
  change1d: number;
  change1dPct: number;
  change30dPct: number;
  volume?: number;
  points30: ChartPoint[];
  alert?: Alert;
};

export type AlertRow = WatchRow & { alert: Alert };

export type NewsItem = { id: string; symbol: string; logo?: Logo; when: string; source: string; headline: string };

export type WatchlistData = { rows: WatchRow[]; news: NewsItem[] };

/** One point of the summary; the topic picks its icon. */
export type SummaryPoint = { topic: 'moves' | 'classes' | 'alerts'; text: string };

export type Distribution = { kind: Kind; label: string; category: 1 | 2 | 3 | 4 | 5; count: number }[];

export type WatchlistWidgets = {
  /** In table order: by asset class (KINDS order), biggest |1D| move first inside each. */
  rows: Loadable<WatchRow[]>;
  /** The biggest |1D| move of all. */
  biggest: Loadable<WatchRow>;
  /** Rows with an alert, nearest (and triggered) first. Empty list (ready) = prices loaded but no alert set. */
  alerts: Loadable<AlertRow[]>;
  distribution: Loadable<Distribution>;
  news: Loadable<NewsItem[]>;
  summary: Loadable<SummaryPoint[]>;
};

// --- Sample 30-day paths ---------------------------------------------------------------------------

/** Small seeded PRNG (mulberry32), so the sample paths are the same on every load. */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The last `count` business days up to 14 Dec 2026, oldest first. */
function businessDays(count: number) {
  const days: string[] = [];
  const d = new Date('2026-12-14T00:00:00Z');
  while (days.length < count) {
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) days.unshift(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return days;
}

/** A path from the price 30 days ago to the close, ending on the previous close and the close. */
function path(s: Sample, seed: number): ChartPoint[] {
  const days = businessDays(22);
  const start = s.close / (1 + s.change30dPct / 100);
  const rnd = random(seed);
  const n = days.length - 2; // the last two points are the previous close and the close
  let walk = 0;
  const steps = Array.from({ length: n + 1 }, () => (walk += rnd() - 0.5));
  const values = steps.map((w, i) => {
    const bridge = w - (steps[n] * i) / n; // 0 at both ends
    return start + ((s.previous - start) * i) / n + bridge * start * 0.006;
  });
  values[n] = s.previous;
  values.push(s.close);
  return days.map((date, i) => ({ date, value: values[i] }));
}

// --- Rows, alerts, news ------------------------------------------------------------------------------

function alertFor(price: number, a: { side: 'above' | 'below'; level: number }): Alert {
  const triggered = a.side === 'above' ? price >= a.level : price <= a.level;
  const distancePct = triggered ? 0 : (Math.abs(a.level - price) / price) * 100;
  return { ...a, distancePct, status: triggered ? 'triggered' : distancePct <= NEAR_PCT ? 'near' : 'far' };
}

function buildRows(): WatchRow[] {
  return WATCHED.map((s, i) => ({
    symbol: s.symbol,
    name: s.name,
    kind: s.kind,
    venue: s.venue,
    logo: s.logo,
    decimals: s.kind === 'forex' ? 4 : 2,
    price: s.close,
    change1d: s.close - s.previous,
    change1dPct: ((s.close - s.previous) / s.previous) * 100,
    change30dPct: s.change30dPct,
    volume: s.volume,
    points30: path(s, 17 + i * 31),
    alert: s.alert && alertFor(s.close, s.alert),
  }));
}

const SOURCE = 'Evenrate Newsdesk (sample)';
const NEWS: NewsItem[] = [
  { id: 'n1', symbol: 'BTC/EUR', logo: { src: bitcoinLogo }, when: '1 hour ago', source: SOURCE, headline: 'Bitcoin tops €92,000 as spot ETF inflows pick up for a third straight session' },
  { id: 'n2', symbol: 'ASML', logo: { src: asmlLogo }, when: '3 hours ago', source: SOURCE, headline: 'ASML climbs 2.4% as chip equipment orders beat forecasts; shares near €645' },
  { id: 'n3', symbol: 'MC', logo: { src: lvmhLogo }, when: 'yesterday', source: SOURCE, headline: 'LVMH slides below €590 on softer luxury demand in Asia' },
  { id: 'n4', symbol: 'BRN G7', logo: { icon: Droplet }, when: '2 days ago', source: SOURCE, headline: 'Brent falls toward $72 as OPEC+ output talk weighs on crude' },
];

/** The watchlist. Static sample data, so it is ready at once; retry has nothing to do. */
export function useWatchlistData(): { state: Loadable<WatchlistData>; retry: () => void } {
  const state = useMemo<Loadable<WatchlistData>>(() => ({ status: 'ready', data: { rows: buildRows(), news: NEWS } }), []);
  return { state, retry: () => {} };
}

export function buildWatchlist(state: Loadable<WatchlistData>): WatchlistWidgets {
  if (state.status !== 'ready') return { rows: state, biggest: state, alerts: state, distribution: state, news: state, summary: state };
  if (!state.data.rows.length) {
    const empty = { status: 'empty' } as const;
    return { rows: empty, biggest: empty, alerts: empty, distribution: empty, news: empty, summary: empty };
  }
  const byMove = [...state.data.rows].sort((a, b) => Math.abs(b.change1dPct) - Math.abs(a.change1dPct));
  const order = (k: Kind) => KINDS.findIndex((x) => x.kind === k);
  const rows = [...byMove].sort((a, b) => order(a.kind) - order(b.kind)); // stable: keeps the move order per kind
  const alerts = rows.filter((r): r is AlertRow => r.alert !== undefined).sort((a, b) => a.alert.distancePct - b.alert.distancePct);
  const distribution = KINDS.map(({ kind, label, category }) => ({ kind, label, category, count: rows.filter((r) => r.kind === kind).length }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count);
  return {
    rows: { status: 'ready', data: rows },
    biggest: { status: 'ready', data: byMove[0] },
    alerts: { status: 'ready', data: alerts },
    distribution: { status: 'ready', data: distribution },
    news: state.data.news.length ? { status: 'ready', data: state.data.news } : { status: 'empty' },
    summary: { status: 'ready', data: summarize(rows, alerts) },
  };
}

/** The watchlist summary, written from the numbers (a mock of an AI summary: no model call). */
function summarize(rows: WatchRow[], alerts: AlertRow[]): SummaryPoint[] {
  const up = rows.filter((r) => r.change1dPct > 0);
  const down = rows.filter((r) => r.change1dPct < 0);
  const best = [...rows].sort((a, b) => b.change1dPct - a.change1dPct);
  const worst = best.at(-1)!;
  const move = (r: WatchRow) => `${r.name} (${formatPct(r.change1dPct)})`;
  const triggered = alerts.filter((a) => a.alert.status === 'triggered');
  const near = alerts.filter((a) => a.alert.status === 'near');
  const kindsUp = KINDS.filter(({ kind }) => {
    const group = rows.filter((r) => r.kind === kind);
    return group.length && group.reduce((s, r) => s + r.change1dPct, 0) / group.length > 0;
  }).map((k) => k.label.toLowerCase());

  const [moves, classes, levels] = [
    `${up.length} of ${rows.length} symbols rose. ${move(best[0])} and ${move(best[1])} led; ${move(worst)} fell the most.`,
    kindsUp.length === 0
      ? `No asset class was up on average; ${down.length} symbols ended lower.`
      : kindsUp.length === 1
        ? `${kindsUp[0][0].toUpperCase()}${kindsUp[0].slice(1)} was the only asset class up on average; ${down.length} symbols ended lower.`
        : `Up on average: ${kindsUp.join(', ')}. ${down.length} symbols ended lower.`,
    [
      triggered.length ? `${triggered.map((a) => `${a.name} crossed ${formatPrice(a.alert.level, a.decimals)}`).join(', ')}.` : 'No alert triggered.',
      near.length ? `Closest to a level: ${near.slice(0, 2).map((a) => `${a.name}, ${formatPctPlain(a.alert.distancePct)} from ${formatPrice(a.alert.level, a.decimals)}`).join('; ')}.` : '',
    ].filter(Boolean).join(' '),
  ];
  return [
    { topic: 'moves', text: moves },
    { topic: 'classes', text: classes },
    { topic: 'alerts', text: levels },
  ];
}

// --- Formatting ------------------------------------------------------------------------------------

const priceFormats = new Map<number, Intl.NumberFormat>();
/** Prices and levels with fixed decimals (4 for forex, 2 otherwise), thousands separated. */
export function formatPrice(n: number, decimals = 2) {
  if (!priceFormats.has(decimals)) {
    priceFormats.set(decimals, new Intl.NumberFormat('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  }
  return priceFormats.get(decimals)!.format(n);
}
const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 2 });
/** Volume, e.g. "1.24M" or "18.4K"; "–" where there is none (indices, spot forex). */
export const formatVolume = (n?: number) => (n === undefined ? '–' : compact.format(n).toUpperCase());
export const formatPctPlain = (n: number) => `${n.toFixed(2)}%`;
export function formatPct(n: number) {
  const r = Number(n.toFixed(2));
  return `${r > 0 ? '+' : r < 0 ? '−' : ''}${Math.abs(r).toFixed(2)}%`;
}
export const formatLevel = (a: Alert, decimals = 2) => `${a.side === 'above' ? 'Above' : 'Below'} ${formatPrice(a.level, decimals)}`;
/** Short form for the table column: "≥ 645.00" (above) or "≤ 590.00" (below). */
export const formatLevelShort = (a: Alert, decimals = 2) => `${a.side === 'above' ? '≥' : '≤'}\u00a0${formatPrice(a.level, decimals)}`;
export const formatDistance = (a: Alert) => (a.status === 'triggered' ? 'Reached' : formatPctPlain(a.distancePct));
