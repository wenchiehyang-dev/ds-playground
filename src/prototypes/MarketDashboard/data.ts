// All data for the market dashboard: fetching, calculations and formatting.
// Components never fetch; they get a `Loadable<...>` prop built here.
//
// Flow:  Frankfurter API → fetchMarketData() → MarketData (raw series)
//        → buildModel() → DashboardModel (one ready-made slice per widget)
//        → useMarketData() → MarketState → widget(state, pick) → widget props

import { useEffect, useState } from 'react';

// ---------------------------------------------------------------------------
// Config

const API = 'https://api.frankfurter.dev/v2';
export const BASE = 'EUR';
export const CURRENCIES = ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK', 'NOK', 'PLN'] as const;
export type Currency = (typeof CURRENCIES)[number];
export const KPI_CURRENCIES: Currency[] = ['USD', 'GBP', 'CHF', 'JPY'];
const CHART_CURRENCY: Currency = 'USD';
export const RANGES = [30, 90, 365] as const;
export type Range = (typeof RANGES)[number];
const LOOKBACK_DAYS = 365 + 7; // a week extra so the 365-day chart and 30-day changes have a starting point

// ---------------------------------------------------------------------------
// Types

export type Point = { date: string; value: number };

/** Raw data after fetching: business days only, oldest first. */
export type MarketData = {
  series: Record<Currency, Point[]>;
  names: Record<string, string>;
  /** Latest business day in the data. */
  asOf: string;
  /** The business day before `asOf`, used for 1-day changes. */
  previous: string;
};

export type Kpi = {
  code: Currency;
  pair: string;
  rate: number;
  change: number;
  changePct: number;
  /** Last 30 days of rates, oldest first, for the sparkline. */
  trend: number[];
};

export type RateRow = {
  code: Currency;
  name: string;
  rate: number;
  change1dPct: number;
  change30dPct: number;
  high30: number;
  low30: number;
  /** Last 30 days of rates, oldest first, for the sparkline. */
  trend: number[];
};

export type Mover = { code: Currency; pair: string; rate: number; change30dPct: number };
/** Top 3 risers and top 3 fallers by 30-day change. */
export type Movers = { up: Mover[]; down: Mover[] };

export type ChartData = { pair: string; byRange: Record<Range, Point[]> };

export type ConverterData = {
  /** Units of each currency per 1 EUR, EUR included (= 1). */
  rates: Record<string, number>;
  options: { value: string; label: string }[];
  /** Date of the rates used. */
  asOf: string;
};

export type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string };

export type DashboardModel = {
  asOf: string;
  previous: string;
  kpis: Kpi[];
  chart: ChartData;
  rows: RateRow[];
  movers: Movers;
  converter: ConverterData;
  chat: ChatMessage[];
  /** Suggested questions shown as chips under a short conversation. */
  suggestions: string[];
};

/** What every widget receives: one of the four states. */
export type Loadable<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'ready'; value: T };

export type MarketState = Loadable<DashboardModel>;

// ---------------------------------------------------------------------------
// Fetching

type ApiRate = { date: string; base: string; quote: string; rate: number };
type ApiCurrency = { iso_code: string; name: string };

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

/** Two requests: one year of ECB daily EUR rates for all 8 currencies, and currency names. */
export async function fetchMarketData(signal?: AbortSignal): Promise<MarketData | null> {
  const from = shiftDate(todayIso(), -LOOKBACK_DAYS);
  // providers=ECB: the ECB's official daily fixing. Without it, v2 averages ~90 central
  // banks that each quote a different date, which blurs "change vs. previous day".
  const ratesUrl = `${API}/rates?base=${BASE}&quotes=${CURRENCIES.join(',')}&from=${from}&providers=ECB`;
  const [rates, currencies] = await Promise.all([
    getJson<ApiRate[]>(ratesUrl, signal),
    getJson<ApiCurrency[]>(`${API}/currencies`, signal),
  ]);

  const series = Object.fromEntries(CURRENCIES.map((code) => [code, [] as Point[]])) as Record<Currency, Point[]>;
  // Safety net: the ECB doesn't fix on weekends, but drop any weekend rows so
  // "1-day change" always compares two business days.
  for (const row of rates) {
    if (isWeekend(row.date) || !(row.quote in series)) continue;
    series[row.quote as Currency].push({ date: row.date, value: row.rate });
  }
  for (const code of CURRENCIES) series[code].sort((a, b) => a.date.localeCompare(b.date));

  if (CURRENCIES.some((code) => series[code].length < 2)) return null; // empty

  const dates = series[CURRENCIES[0]].map((p) => p.date);
  const names = Object.fromEntries(currencies.map((c) => [c.iso_code, c.name]));
  return { series, names, asOf: dates[dates.length - 1], previous: dates[dates.length - 2] };
}

// ---------------------------------------------------------------------------
// Calculations

const last = <T,>(items: T[]) => items[items.length - 1];
const pctChange = (now: number, then: number) => ((now - then) / then) * 100;

/** The last point on or before `date`. */
function onOrBefore(points: Point[], date: string): Point {
  let found = points[0];
  for (const p of points) {
    if (p.date > date) break;
    found = p;
  }
  return found;
}

function since(points: Point[], date: string) {
  return points.filter((p) => p.date > date);
}

export function buildModel(data: MarketData): DashboardModel {
  const { series, names, asOf, previous } = data;
  const thirtyDaysAgo = shiftDate(asOf, -30);

  const rows: RateRow[] = CURRENCIES.map((code) => {
    const points = series[code];
    const rate = last(points).value;
    const prev = onOrBefore(points, previous).value;
    const month = since(points, thirtyDaysAgo).map((p) => p.value);
    return {
      code,
      name: names[code] ?? code,
      rate,
      change1dPct: pctChange(rate, prev),
      change30dPct: pctChange(rate, onOrBefore(points, thirtyDaysAgo).value),
      high30: Math.max(...month),
      low30: Math.min(...month),
      trend: month,
    };
  });

  const kpis: Kpi[] = KPI_CURRENCIES.map((code) => {
    const points = series[code];
    const rate = last(points).value;
    const prev = onOrBefore(points, previous).value;
    const trend = since(points, thirtyDaysAgo).map((p) => p.value);
    return { code, pair: pair(code), rate, change: rate - prev, changePct: pctChange(rate, prev), trend };
  });

  const chartPoints = series[CHART_CURRENCY];
  const chart: ChartData = {
    pair: pair(CHART_CURRENCY),
    byRange: Object.fromEntries(
      RANGES.map((days) => [days, since(chartPoints, shiftDate(asOf, -days))]),
    ) as Record<Range, Point[]>,
  };

  const toMover = (row: RateRow): Mover => ({ code: row.code, pair: pair(row.code), rate: row.rate, change30dPct: row.change30dPct });
  const by30d = [...rows].sort((a, b) => b.change30dPct - a.change30dPct);
  const movers: Movers = {
    up: by30d.filter((r) => r.change30dPct >= 0.005).slice(0, 3).map(toMover),
    down: by30d.filter((r) => r.change30dPct <= -0.005).reverse().slice(0, 3).map(toMover),
  };

  const converter: ConverterData = {
    rates: { [BASE]: 1, ...Object.fromEntries(rows.map((r) => [r.code, r.rate])) },
    // Codes only, so nothing truncates in the narrow selects.
    options: [BASE, ...CURRENCIES].map((code) => ({ value: code, label: code })),
    asOf,
  };

  const model: DashboardModel = { asOf, previous, kpis, chart, rows, movers, converter, chat: [], suggestions: [] };
  model.chat = buildChat(model);
  model.suggestions = ['How is CHF doing?', 'Which currency moved most this month?', 'How is JPY doing?'];
  return model;
}

/** Stat change line for a KPI: "0.0018 (−0.16%)" with a direction for the arrow and color. */
export function kpiChange(kpi: Kpi): { value: string; direction: 'up' | 'down' | 'flat' } {
  const pct = Number(Math.abs(kpi.changePct).toFixed(2));
  const sign = pct === 0 ? '' : kpi.changePct > 0 ? '+' : '\u2212';
  return {
    value: `${Math.abs(kpi.change).toFixed(rateDecimals(kpi.rate))} (${sign}${pct.toFixed(2)}%)`,
    direction: trendTone(kpi.changePct),
  };
}

/** Direction of a % change, for coloring a change-only visual (e.g. a sparkline in a change column). */
export const trendTone = (pct: number): 'up' | 'down' | 'flat' => (Math.abs(pct) < 0.005 ? 'flat' : pct > 0 ? 'up' : 'down');

/** Cross rate via EUR: amount × (EUR→to) ÷ (EUR→from). */
export function convert(rates: Record<string, number>, amount: number, from: string, to: string): number | null {
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate || !Number.isFinite(amount)) return null;
  return (amount / fromRate) * toRate;
}

// ---------------------------------------------------------------------------
// Chat mock: canned answers, always built from the numbers on screen. No AI calls.

const movement = (pct: number) =>
  Math.abs(pct) < 0.005 ? 'unchanged' : `${pct > 0 ? 'up' : 'down'} ${Math.abs(pct).toFixed(2)}%`;

function describe(row: RateRow, asOf: string) {
  return (
    `${pair(row.code)} is ${movement(row.change1dPct)} on ${formatDate(asOf)}, at ${formatRate(row.rate)}. ` +
    `Over 30 days it's ${movement(row.change30dPct)}, ranging ${formatRate(row.low30)}–${formatRate(row.high30)}.`
  );
}

function buildChat(model: DashboardModel): ChatMessage[] {
  const { rows, asOf } = model;
  const up = rows.filter((r) => r.change1dPct >= 0.005).length;
  const down = rows.filter((r) => r.change1dPct <= -0.005).length;
  const biggest1d = [...rows].sort((a, b) => Math.abs(b.change1dPct) - Math.abs(a.change1dPct))[0];
  const usd = rows.find((r) => r.code === 'USD')!;

  return [
    { id: 'q1', role: 'user', text: 'How is the euro doing today?' },
    {
      id: 'a1',
      role: 'assistant',
      text:
        `On ${formatDate(asOf)} the euro is up against ${up} of ${rows.length} currencies and down against ${down}. ` +
        `Biggest move: ${pair(biggest1d.code)} is ${movement(biggest1d.change1dPct)}, now ${formatRate(biggest1d.rate)}.`,
    },
    { id: 'q2', role: 'user', text: "What's the 30-day range for EUR/USD?" },
    {
      id: 'a2',
      role: 'assistant',
      text:
        `EUR/USD traded between ${formatRate(usd.low30)} and ${formatRate(usd.high30)} over the last 30 days. ` +
        `It's at ${formatRate(usd.rate)} now, ${movement(usd.change30dPct)} vs. 30 days ago.`,
    },
  ];
}

function biggestMover(rows: RateRow[]) {
  const top = [...rows].sort((a, b) => Math.abs(b.change30dPct) - Math.abs(a.change30dPct))[0];
  return `${pair(top.code)} moved most: ${movement(top.change30dPct)} over 30 days, now ${formatRate(top.rate)}.`;
}

/** Canned reply for a typed question: describes any currency it mentions. */
export function answerQuestion(model: DashboardModel, question: string): string {
  const mentioned = model.rows.filter((row) => new RegExp(`\\b${row.code}\\b`, 'i').test(question));
  if (mentioned.length > 0) return mentioned.map((row) => describe(row, model.asOf)).join(' ');
  if (/\b(most|biggest|mover|movers)\b/i.test(question)) return biggestMover(model.rows);
  return (
    'This is a demo: I only know the rates on this screen. Ask about a currency code, e.g. "How is CHF doing?" ' +
    describe(model.rows[0], model.asOf)
  );
}

// ---------------------------------------------------------------------------
// React glue

/** Fetches once on mount; `retry` fetches again. */
export function useMarketData(): { state: MarketState; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<MarketState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchMarketData(controller.signal)
      .then((data) => setState(data ? { status: 'ready', value: buildModel(data) } : { status: 'empty' }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  };
  return { state, retry };
}

/** One widget's slice of the dashboard state. Turns into "empty" when the slice has no items. */
export function widget<T>(state: MarketState, pick: (model: DashboardModel) => T): Loadable<T> {
  if (state.status !== 'ready') return state;
  const value = pick(state.value);
  if (Array.isArray(value) && value.length === 0) return { status: 'empty' };
  return { status: 'ready', value };
}

// ---------------------------------------------------------------------------
// Formatting: 4 decimals for rates, 2 for % and amounts.

// The ECB publishes most rates with 4 decimals but JPY (and anything >= 100) with 2.
// Padding 174.81 to 174.8100 shows precision the data doesn't have.
export const rateDecimals = (n: number) => (Math.abs(n) >= 100 ? 2 : 4);
const rateFormats = { 2: new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  4: new Intl.NumberFormat('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 }) };
const amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const longDateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatRate = (n: number) => rateFormats[rateDecimals(n)].format(n);
export const formatAmount = (n: number) => amountFormat.format(n);
export const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`));
export const formatLongDate = (iso: string) => longDateFormat.format(new Date(`${iso}T00:00:00Z`));
export const pair = (code: string) => `${BASE}/${code}`;

// ---------------------------------------------------------------------------
// Dates (ISO yyyy-mm-dd, UTC)

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
function shiftDate(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function isWeekend(iso: string) {
  const day = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}
