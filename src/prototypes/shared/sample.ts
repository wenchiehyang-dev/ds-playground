// Sample data helpers for the screens without a live source (everything but the ECB rates). Values are
// illustrative, as of the close on Mon 14 Dec 2026, like the Watchlist; price paths come from a fixed seed, so
// every review shows the same screen.
import { useMemo } from 'react';
import type { ChartPoint } from 'ds-playground';
import type { Loadable } from './fxData';

export type { Loadable };

export const SAMPLE_AS_OF = 'Sample prices · close 14 Dec 2026, 17:30 CET';
export const LAST_CLOSE = '2026-12-14';

/** Small seeded PRNG (mulberry32). */
export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from a string, so each symbol gets its own path. */
export const seedOf = (text: string) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/** The last `count` business days up to 14 Dec 2026, oldest first. */
export function businessDays(count: number, until = LAST_CLOSE) {
  const days: string[] = [];
  const d = new Date(`${until}T00:00:00Z`);
  while (days.length < count) {
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6) days.unshift(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return days;
}

/**
 * A path over `days` business days that starts at `last / (1 + changePct / 100)` and ends exactly at `last`:
 * a straight line plus a random-walk bridge (zero at both ends). `noise` is the daily step in % of the level.
 */
export function samplePath(key: string, last: number, changePct: number, days = 22, noise = 0.6): ChartPoint[] {
  const next = random(seedOf(key));
  const first = last / (1 + changePct / 100);
  const walk = [0];
  for (let i = 1; i < days; i++) walk.push(walk[i - 1] + (next() - 0.5) * 2);
  const end = walk[days - 1];
  const step = (last * noise) / 100;
  return businessDays(days).map((date, i) => {
    const t = days === 1 ? 1 : i / (days - 1);
    return { date, value: first + (last - first) * t + (walk[i] - end * t) * step };
  });
}

// --- Formatting -------------------------------------------------------------------------------------

const MINUS = '−';
const grouped = (n: number, decimals: number) =>
  n.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/** A price with fixed decimals and thousands separators: 4 for FX, 2 for the rest. */
export const formatPrice = (n: number, decimals = 2) => grouped(n, decimals);
/** Signed percent, 2 decimals, real minus: "+0.42%", "−0.16%". */
export function formatPct(n: number, decimals = 2) {
  const r = Number(n.toFixed(decimals));
  return `${r > 0 ? '+' : r < 0 ? MINUS : ''}${Math.abs(r).toFixed(decimals)}%`;
}
/** The direction of a change, for Stat's change line. */
export const direction = (n: number): 'up' | 'down' | 'flat' => (n > 0 ? 'up' : n < 0 ? 'down' : 'flat');

/** Stat change line from a level and its 1-day change in %: "15.20 (+2.42%)". */
export function changeLine(last: number, changePct: number, decimals = 2) {
  const previous = last / (1 + changePct / 100);
  return { value: `${formatPrice(Math.abs(last - previous), decimals)} (${formatPct(changePct)})`, direction: direction(changePct) };
}

// --- Loadable helpers -------------------------------------------------------------------------------

/** A widget's own Loadable, taken from the screen's: `pick` returns null (or an empty list) for "empty". */
export function part<T, U>(state: Loadable<T>, pick: (data: T) => U | null | undefined): Loadable<U> {
  if (state.status !== 'ready') return state;
  const data = pick(state.data);
  if (data == null || (Array.isArray(data) && data.length === 0)) return { status: 'empty' };
  return { status: 'ready', data };
}

/** Sample data as a ready Loadable; `retry` does nothing (there is nothing to fetch). */
export function useSample<T>(build: () => T): { state: Loadable<T>; retry: () => void } {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const state = useMemo<Loadable<T>>(() => ({ status: 'ready', data: build() }), []);
  return { state, retry: () => {} };
}

/** Chart ranges cut from the end of one long series: 1M (22 business days), 3M (66), 1Y (all). */
export function toRanges(points: ChartPoint[], keys: ('1M' | '3M' | '6M' | '1Y' | '2Y')[] = ['1M', '3M', '1Y']) {
  const days = { '1M': 22, '3M': 66, '6M': 130, '1Y': 260, '2Y': 520 } as const;
  return keys.map((key) => ({ key, label: key, points: points.slice(-days[key]) }));
}

/**
 * One year of business days (260) ending at `last`, where the last 22 days (1M) move `d30` % and the whole year
 * moves `y1` %: the 1M and 1Y changes on a chart match the numbers shown next to it.
 */
export function yearPath(key: string, last: number, d30: number, y1: number, noise = 0.6): ChartPoint[] {
  const monthStart = last / (1 + d30 / 100);
  const head = samplePath(`${key}:y`, monthStart, ((monthStart / (last / (1 + y1 / 100))) - 1) * 100, 239, noise);
  const tail = samplePath(`${key}:m`, last, d30, 22, noise);
  const dates = businessDays(260);
  return [...head, ...tail.slice(1)].map((p, i) => ({ date: dates[i], value: p.value }));
}
