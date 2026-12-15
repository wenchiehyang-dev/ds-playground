// Data for the watchlist. Rates come from the FX dashboard's data layer (live ECB rates via Frankfurter, the same
// data as FxDashboardV3); this file picks the watched pairs and adds the alert levels.
import type { ChartPoint } from 'ds-playground';
import { currencyStats, formatPctPlain, formatRate, type FxData, type Loadable, type Quote } from '../FxDashboard/data';

/** Within this distance of its level (in %), an alert counts as near. */
export const NEAR_PCT = 0.5;

/**
 * The watched pairs and their optional alert. Mock: the ECB data is live, so a fixed level would drift out of range.
 * Each level is set relative to the latest fixing (`offsetPct`) and rounded to a round number, so the screen always
 * shows a mix of near, far and triggered alerts. A real watchlist stores the absolute level the user typed.
 */
const WATCHED: { code: Quote; alert?: { side: 'above' | 'below'; offsetPct: number } }[] = [
  { code: 'USD', alert: { side: 'above', offsetPct: 0.3 } },
  { code: 'GBP', alert: { side: 'below', offsetPct: 0.15 } },
  { code: 'CHF', alert: { side: 'below', offsetPct: -1.2 } },
  { code: 'JPY', alert: { side: 'above', offsetPct: 2.4 } },
  { code: 'SEK' },
  { code: 'NOK', alert: { side: 'above', offsetPct: 0.6 } },
  { code: 'PLN' },
  { code: 'CNY', alert: { side: 'below', offsetPct: -3.1 } },
];

export type AlertStatus = 'triggered' | 'near' | 'far';

export type Alert = {
  side: 'above' | 'below';
  level: number;
  /** How far the rate still has to move to reach the level, in % of the rate. 0 once triggered. */
  distancePct: number;
  status: AlertStatus;
};

export type WatchRow = {
  code: Quote;
  pair: string;
  rate: number;
  change1d: number;
  change1dPct: number;
  change30dPct: number;
  points30: ChartPoint[];
  alert?: Alert;
};

export type WatchlistWidgets = {
  /** Biggest |1D| move first. */
  rows: Loadable<WatchRow[]>;
  /** Rows with an alert, nearest (and triggered) first. Empty list (ready) = rates loaded but no alert set. */
  alerts: Loadable<(WatchRow & { alert: Alert })[]>;
};

/** Round to a level a person would type: 0.001 steps under 10, 0.01 under 100, 0.1 above. */
function roundLevel(n: number) {
  const step = n < 10 ? 0.001 : n < 100 ? 0.01 : 0.1;
  return Math.round(n / step) * step;
}

function alertFor(rate: number, a: { side: 'above' | 'below'; offsetPct: number }): Alert {
  const level = roundLevel(rate * (1 + a.offsetPct / 100));
  const triggered = a.side === 'above' ? rate >= level : rate <= level;
  const distancePct = triggered ? 0 : (Math.abs(level - rate) / rate) * 100;
  return { side: a.side, level, distancePct, status: triggered ? 'triggered' : distancePct <= NEAR_PCT ? 'near' : 'far' };
}

export function buildWatchlist(state: Loadable<FxData>): WatchlistWidgets {
  if (state.status !== 'ready') return { rows: state, alerts: state };
  const rows = WATCHED.flatMap(({ code, alert }): WatchRow[] => {
    const s = currencyStats(code, state.data.series[code] ?? []);
    if (!s) return [];
    return [
      {
        code,
        pair: `EUR/${code}`,
        rate: s.rate,
        change1d: s.change1d,
        change1dPct: s.change1dPct,
        change30dPct: s.change30dPct,
        points30: s.points30,
        alert: alert && alertFor(s.rate, alert),
      },
    ];
  }).sort((a, b) => Math.abs(b.change1dPct) - Math.abs(a.change1dPct));
  if (!rows.length) return { rows: { status: 'empty' }, alerts: { status: 'empty' } };

  const alerts = rows
    .filter((r): r is WatchRow & { alert: Alert } => r.alert !== undefined)
    .sort((a, b) => a.alert.distancePct - b.alert.distancePct);
  return { rows: { status: 'ready', data: rows }, alerts: { status: 'ready', data: alerts } };
}

export const formatLevel = (a: Alert) => `${a.side === 'above' ? 'Above' : 'Below'} ${formatRate(a.level)}`;
export const formatDistance = (a: Alert) => (a.status === 'triggered' ? 'Reached' : formatPctPlain(a.distancePct));
