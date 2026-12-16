// FX data shared by the euro-rate screens (FX dashboard, Rates, Nordic currencies, CHF hedging, EM carry): fetching, calculations, formatting and the mocked chat script.
// Components never fetch or calculate; they get props built here.
//
// Flow:
//   Frankfurter API (ECB provider, 1 request, all 29 ECB currencies)
//     → fetchFxData()      raw series per currency, oldest first
//     → useFxData()        Loadable<FxData> (loading | error | empty | ready) + retry, then a check for
//                          new fixings every minute (Freshness: when it last answered)
//     → buildWidgets()     one Loadable per widget (KPIs, chart, rates, cross rates, movers,
//                          52-week range, fixings, converter, chat)
//     → FxDashboardView    passes each widget its own Loadable as props

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChartPoint } from 'ds-playground';

const API = 'https://api.frankfurter.dev/v2';

// ---------------------------------------------------------------------------------------------
// Currencies: every currency the ECB fixes against the euro. Majors first, then by region.

export const CURRENCY_NAMES = {
  EUR: 'Euro',
  USD: 'US dollar',
  GBP: 'British pound',
  CHF: 'Swiss franc',
  JPY: 'Japanese yen',
  CNY: 'Chinese yuan',
  SEK: 'Swedish krona',
  NOK: 'Norwegian krone',
  PLN: 'Polish złoty',
  AUD: 'Australian dollar',
  CAD: 'Canadian dollar',
  NZD: 'New Zealand dollar',
  DKK: 'Danish krone',
  CZK: 'Czech koruna',
  HUF: 'Hungarian forint',
  RON: 'Romanian leu',
  ISK: 'Icelandic króna',
  TRY: 'Turkish lira',
  ILS: 'Israeli shekel',
  HKD: 'Hong Kong dollar',
  SGD: 'Singapore dollar',
  KRW: 'South Korean won',
  INR: 'Indian rupee',
  IDR: 'Indonesian rupiah',
  MYR: 'Malaysian ringgit',
  PHP: 'Philippine peso',
  THB: 'Thai baht',
  BRL: 'Brazilian real',
  MXN: 'Mexican peso',
  ZAR: 'South African rand',
} as const;

export type Code = keyof typeof CURRENCY_NAMES;
export type Quote = Exclude<Code, 'EUR'>;
export const QUOTES = (Object.keys(CURRENCY_NAMES) as Code[]).filter((c): c is Quote => c !== 'EUR');

const KPI_QUOTES: Quote[] = ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK'];
const CHART_QUOTE: Quote = 'USD';
const CROSS_CODES: Code[] = ['EUR', 'USD', 'GBP', 'CHF', 'JPY', 'CNY'];
const RANGE_QUOTES: Quote[] = ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK'];
const MOVERS_PER_SIDE = 3;
const FIXINGS_COUNT = 6;
const TRADING_DAYS_PER_YEAR = 252;

// ---------------------------------------------------------------------------------------------
// Types

export type Loadable<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'ready'; data: T };

/** Raw data: ECB business days only, oldest first, one series per quote currency (base EUR). */
export type FxData = {
  series: Record<Quote, ChartPoint[]>;
};

export type Kpi = {
  code: Quote;
  /** Unformatted, for components that format themselves (Delta). */
  value: number;
  change1d: number;
  change1dPct: number;
  pair: string;
  /** Today's rate, 4 decimals. */
  rate: string;
  /** For Stat's change line, e.g. "0.0018 (−0.16%)". */
  change: { value: string; direction: 'up' | 'down' | 'flat' };
};

export type RangeKey = '30' | '90' | '365';
export type ChartRange = {
  key: RangeKey;
  label: string;
  points: ChartPoint[];
  low: string;
  high: string;
  /** Change over the range in %. */
  changePct: number;
};
export type ChartData = { pair: string; ranges: ChartRange[] };

export type RateRow = {
  code: Quote;
  name: string;
  /** Raw numbers for sorting; the table formats them with formatRate / Delta. */
  rate: number;
  change1dPct: number;
  change30dPct: number;
  change1yPct: number;
  high30: number;
  low30: number;
  /** 30-day annualized volatility of daily log returns, in %. */
  vol30: number;
  points30: ChartPoint[];
};

export type CrossData = {
  codes: Code[];
  /** rows[i].values[j] = 1 codes[i] in codes[j], formatted; null on the diagonal. */
  rows: { code: Code; values: (string | null)[] }[];
};

export type MoverRow = { code: Quote; pair: string; rate: number; change1dPct: number };
export type MoversData = { up: MoverRow[]; down: MoverRow[] };

export type RangeRow = {
  code: Quote;
  low1y: number;
  high1y: number;
  rate: number;
  /** Where today's rate sits in the 1-year range: 0 = at the low, 100 = at the high. */
  position: number;
};

export type FixingRow = { date: string; label: string; rate: number; change: number };
export type FixingsData = { pair: string; rows: FixingRow[] };

export type Conversion = {
  /** The input amount, formatted, e.g. "1,000.00" */
  amount: string;
  /** e.g. "1,091.60" */
  result: string;
  /** e.g. "1 EUR = 1.0916 USD" */
  rateLine: string;
};
export type ConverterData = {
  codes: Code[];
  convert: (amount: number, from: Code, to: Code) => Conversion;
};

export type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string };
export type ChatData = {
  messages: ChatMessage[];
  /** Mocked AI: a canned answer built from the same numbers as the dashboard. */
  reply: (question: string) => string;
};

export type Widgets = {
  /** Header line, e.g. "As of 30 Nov 2026 · 1D vs 27 Nov". */
  asOf: Loadable<string>;
  kpis: Loadable<Kpi>[];
  kpiPairs: string[];
  chart: Loadable<ChartData>;
  rates: Loadable<RateRow[]>;
  cross: Loadable<CrossData>;
  movers: Loadable<MoversData>;
  range: Loadable<RangeRow[]>;
  fixings: Loadable<FixingsData>;
  converter: Loadable<ConverterData>;
  chat: Loadable<ChatData>;
};

// ---------------------------------------------------------------------------------------------
// Fetching

type ApiRate = { date: string; base: string; quote: string; rate: number };

function isoDaysAgo(days: number, from = new Date()) {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

type FetchOptions = {
  /** Calendar days back from today. Default ~380, so the 1-year figures have a starting point. */
  days?: number;
  /** Quote currencies. Default: every ECB currency. */
  quotes?: readonly Quote[];
};

async function requestRates(url: string, signal?: AbortSignal, cache?: RequestCache): Promise<ApiRate[]> {
  let response: Response;
  try {
    response = await fetch(url, { signal, cache });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new Error("Couldn't reach the rates service. Check your connection.", { cause: error });
  }
  if (!response.ok) throw new Error(`The rates service answered ${response.status}.`);
  return (await response.json()) as ApiRate[];
}

const ratesUrl = (from: string, quotes: readonly Quote[]) => `${API}/providers/ecb/rates?from=${from}&quotes=${quotes.join(',')}`;

/**
 * One request: ECB reference rates (business days only, so "1-day change" = vs the previous fixing),
 * base EUR, all ECB currencies (or `quotes`), `days` back.
 */
export async function fetchFxData(signal?: AbortSignal, { days = 380, quotes = QUOTES }: FetchOptions = {}): Promise<FxData> {
  const rows = await requestRates(ratesUrl(isoDaysAgo(days), quotes), signal);
  const series = Object.fromEntries(QUOTES.map((q) => [q, [] as ChartPoint[]])) as Record<Quote, ChartPoint[]>;
  for (const row of rows) {
    if (row.base === 'EUR' && row.quote in series) series[row.quote as Quote].push({ date: row.date, value: row.rate });
  }
  for (const q of QUOTES) series[q].sort((a, b) => a.date.localeCompare(b.date));
  return { series };
}

/** The latest fixing date in the data, or undefined with no points. */
const latestDate = (data: FxData) =>
  QUOTES.map((q) => data.series[q].at(-1)?.date)
    .filter((d): d is string => d !== undefined)
    .sort()
    .at(-1);

/**
 * A light check for new fixings: only the days from the latest one we have. Asks the server every time
 * (`no-cache` revalidates, so an unchanged answer stays cheap). Returns the data with new or revised points merged,
 * or the same object when nothing changed.
 */
async function checkForNewFixings(data: FxData, quotes: readonly Quote[], signal?: AbortSignal): Promise<FxData> {
  const since = latestDate(data);
  if (!since) return data;
  const rows = await requestRates(ratesUrl(since, quotes), signal, 'no-cache');
  let changed = false;
  const series = { ...data.series };
  for (const row of rows) {
    if (row.base !== 'EUR' || !(row.quote in series)) continue;
    const q = row.quote as Quote;
    const points = series[q];
    const i = points.findIndex((p) => p.date === row.date);
    if (i >= 0 && points[i].value === row.rate) continue;
    const next = i >= 0 ? points.map((p, j) => (j === i ? { date: row.date, value: row.rate } : p)) : [...points, { date: row.date, value: row.rate }];
    series[q] = next.sort((a, b) => a.date.localeCompare(b.date));
    changed = true;
  }
  return changed ? { series } : data;
}

/** How fresh the data is, for the header's live line. */
export type Freshness = {
  /** When the rates service last answered (the first load or a check), or null before that. */
  checkedAt: Date | null;
  /** A check is running. */
  checking: boolean;
  /** The last check failed: the data on screen is from the check before. */
  checkError: string | null;
  /** Check for new fixings now. */
  check: () => void;
};

/** The ECB publishes once a working day (~16:00 CET), so a check a minute picks up the new fixing without a reload. */
export const FX_CHECK_MS = 60_000;

/**
 * Fetches on mount, then checks for new fixings every `checkMs` (and on `freshness.check()`). `retry` starts over.
 */
export function useFxData({ days, quotes = QUOTES, checkMs = FX_CHECK_MS }: FetchOptions & { checkMs?: number } = {}): {
  state: Loadable<FxData>;
  retry: () => void;
  freshness: Freshness;
} {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Loadable<FxData>>({ status: 'loading' });
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const quoteKey = quotes.join(',');
  /** The data on screen, for the checks (they run outside render). */
  const data = useRef<FxData | null>(null);
  const checkController = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    data.current = null;
    fetchFxData(controller.signal, { days, quotes: quoteKey.split(',') as Quote[] })
      .then((next) => {
        const hasData = QUOTES.some((q) => next.series[q].length > 0);
        data.current = hasData ? next : null;
        setState(hasData ? { status: 'ready', data: next } : { status: 'empty' });
        setCheckedAt(new Date());
        setCheckError(null);
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', message: error.message });
      });
    return () => {
      controller.abort();
      checkController.current?.abort();
    };
  }, [attempt, days, quoteKey]);

  /** One check; replaces the data only if a fixing was added or revised. A running check is not started twice. */
  const check = useCallback(() => {
    const current = data.current;
    if (!current || checkController.current) return;
    const controller = new AbortController();
    checkController.current = controller;
    setChecking(true);
    checkForNewFixings(current, quoteKey.split(',') as Quote[], controller.signal)
      .then((next) => {
        if (next !== current) {
          data.current = next;
          setState({ status: 'ready', data: next });
        }
        setCheckedAt(new Date());
        setCheckError(null);
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setCheckError(error.message);
      })
      .finally(() => {
        checkController.current = null;
        setChecking(false);
      });
  }, [quoteKey]);

  const isReady = state.status === 'ready';
  useEffect(() => {
    if (!isReady) return;
    const timer = setInterval(check, checkMs);
    return () => clearInterval(timer);
  }, [isReady, check, checkMs]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry, freshness: { checkedAt, checking, checkError, check } };
}

// ---------------------------------------------------------------------------------------------
// Formatting

const MINUS = '−';
/** FX rates: always 4 decimals. */
export const formatRate = (n: number) => n.toFixed(4);
const formatAmount = (n: number) =>
  n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Unsigned percent with 2 decimals, e.g. volatility "7.42%". */
export const formatPctPlain = (n: number) => `${n.toFixed(2)}%`;
/** Signed percent with 2 decimals and a real minus: "+0.42%", "−0.16%", "0.00%". */
export function formatPct(n: number) {
  const r = Number(n.toFixed(2));
  return `${r > 0 ? '+' : r < 0 ? MINUS : ''}${Math.abs(r).toFixed(2)}%`;
}
const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (iso: string) => shortDate.format(new Date(`${iso}T00:00:00Z`));
const formatLongDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));

// ---------------------------------------------------------------------------------------------
// Calculations (pure)

const pct = (from: number, to: number) => ((to - from) / from) * 100;
const last = <T>(items: T[]) => items[items.length - 1];
const pair = (q: Quote) => `EUR/${q}`;

/** Points within the last `days` calendar days of the series' latest date. */
function window(points: ChartPoint[], days: number) {
  if (!points.length) return [];
  const cutoff = isoDaysAgo(days, new Date(`${last(points).date}T00:00:00Z`));
  return points.filter((p) => p.date > cutoff);
}

/** Latest point on or before the date `days` calendar days before the latest one: the base for an N-day change. */
function pointDaysBefore(points: ChartPoint[], days: number) {
  const cutoff = isoDaysAgo(days, new Date(`${last(points).date}T00:00:00Z`));
  return [...points].reverse().find((p) => p.date <= cutoff) ?? points[0];
}

/** Annualized volatility in %: standard deviation of daily log returns × √252. */
function annualizedVol(points: ChartPoint[]) {
  const returns = points.slice(1).map((p, i) => Math.log(p.value / points[i].value));
  if (returns.length < 2) return 0;
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, r) => a + (r - mean) ** 2, 0) / (returns.length - 1);
  return Math.sqrt(variance) * Math.sqrt(TRADING_DAYS_PER_YEAR) * 100;
}

function direction(n: number): 'up' | 'down' | 'flat' {
  const r = Number(n.toFixed(4));
  return r > 0 ? 'up' : r < 0 ? 'down' : 'flat';
}

export type CurrencyStats = {
  code: Quote;
  rate: number;
  previous: ChartPoint;
  change1d: number;
  change1dPct: number;
  change30dPct: number;
  change1yPct: number;
  high30: number;
  low30: number;
  high1y: number;
  low1y: number;
  vol30: number;
  points30: ChartPoint[];
};

/** Everything the widgets need for one currency, or null with fewer than 2 points. */
export function currencyStats(code: Quote, points: ChartPoint[]): CurrencyStats | null {
  if (points.length < 2) return null;
  const latest = last(points);
  const previous = points[points.length - 2];
  const points30 = window(points, 30);
  const base30 = pointDaysBefore(points, 30);
  const values30 = points30.map((p) => p.value);
  const values1y = window(points, 365).map((p) => p.value);
  return {
    code,
    rate: latest.value,
    previous,
    change1d: latest.value - previous.value,
    change1dPct: pct(previous.value, latest.value),
    change30dPct: pct(base30.value, latest.value),
    change1yPct: pct(pointDaysBefore(points, 365).value, latest.value),
    high30: Math.max(...values30),
    low30: Math.min(...values30),
    high1y: Math.max(...values1y),
    low1y: Math.min(...values1y),
    // Returns over the 30-day window, starting from the fixing just before it.
    vol30: annualizedVol([base30, ...points30.filter((p) => p.date > base30.date)]),
    points30,
  };
}

function chartRange(key: RangeKey, label: string, points: ChartPoint[]): ChartRange | null {
  if (points.length < 2) return null;
  const base = pointDaysBefore(points, Number(key));
  const slice = [base, ...window(points, Number(key)).filter((p) => p.date > base.date)];
  const values = slice.map((p) => p.value);
  return {
    key,
    label,
    points: slice,
    low: formatRate(Math.min(...values)),
    high: formatRate(Math.max(...values)),
    changePct: pct(slice[0].value, last(slice).value),
  };
}

/** 30D, 90D and 1Y chart data for any pair, for screens that let the user pick which pair the chart shows. */
export function chartFor(state: Loadable<FxData>, quote: Quote): Loadable<ChartData> {
  if (state.status !== 'ready') return state;
  const points = state.data.series[quote] ?? [];
  const ranges = [chartRange('30', '30D', points), chartRange('90', '90D', points), chartRange('365', '1Y', points)].filter(
    (r): r is ChartRange => r !== null,
  );
  return ranges.length ? { status: 'ready', data: { pair: pair(quote), ranges } } : { status: 'empty' };
}

/** Cross rate via EUR: 1 `from` = rate `to`. */
function crossRate(rates: Partial<Record<Code, number>>, from: Code, to: Code) {
  const f = rates[from];
  const t = rates[to];
  return f === undefined || t === undefined ? null : t / f;
}

// ---------------------------------------------------------------------------------------------
// Mocked AI chat: canned answers filled with the real numbers above.

function describeToday(s: CurrencyStats) {
  const dir = s.change1dPct > 0 ? 'up' : s.change1dPct < 0 ? 'down' : 'flat';
  const move = dir === 'flat' ? 'unchanged' : `${dir} ${Math.abs(s.change1dPct).toFixed(2)}%`;
  return `${pair(s.code)} is at ${formatRate(s.rate)}, ${move} vs the previous fixing (${formatDate(s.previous.date)}).`;
}

function buildChat(stats: CurrencyStats[]): ChatData {
  const byCode = Object.fromEntries(stats.map((s) => [s.code, s])) as Partial<Record<Quote, CurrencyStats>>;
  const biggest = [...stats].sort((a, b) => Math.abs(b.change1dPct) - Math.abs(a.change1dPct))[0];
  const best30 = [...stats].sort((a, b) => b.change30dPct - a.change30dPct)[0];
  const worst30 = [...stats].sort((a, b) => a.change30dPct - b.change30dPct)[0];
  const calmest = [...stats].sort((a, b) => a.vol30 - b.vol30)[0];
  const wildest = [...stats].sort((a, b) => b.vol30 - a.vol30)[0];
  const chf = byCode.CHF ?? stats[0];

  const messages: ChatMessage[] = [
    { id: 'u1', role: 'user', text: 'How is the euro doing today?' },
    {
      id: 'a1',
      role: 'assistant',
      text: `${byCode.USD ? describeToday(byCode.USD) : ''} The biggest mover of the ${stats.length} ECB currencies is ${pair(biggest.code)} at ${formatPct(biggest.change1dPct)}.`.trim(),
    },
    { id: 'u2', role: 'user', text: `What about ${pair(chf.code)}?` },
    {
      id: 'a2',
      role: 'assistant',
      text: `${describeToday(chf)} Over 30 days it traded between ${formatRate(chf.low30)} and ${formatRate(chf.high30)} (${formatPct(chf.change30dPct)}), with ${formatPctPlain(chf.vol30)} annualized volatility.`,
    },
    { id: 'u3', role: 'user', text: 'Which currency moved most this month?' },
    {
      id: 'a3',
      role: 'assistant',
      text: `Against the euro, ${best30.code} weakened most: ${pair(best30.code)} ${formatPct(best30.change30dPct)} in 30 days. ${worst30.code} strengthened most: ${pair(worst30.code)} ${formatPct(worst30.change30dPct)}. Calmest: ${calmest.code} (${formatPctPlain(calmest.vol30)} vol); most volatile: ${wildest.code} (${formatPctPlain(wildest.vol30)}).`,
    },
  ];

  function reply(question: string) {
    const mentioned = QUOTES.find((q) => new RegExp(`\\b${q}\\b`, 'i').test(question));
    const s = mentioned ? byCode[mentioned] : undefined;
    if (s) {
      return `${describeToday(s)} 30-day range ${formatRate(s.low30)}–${formatRate(s.high30)}, ${formatPct(s.change30dPct)} over 30 days, ${formatPct(s.change1yPct)} over a year. Volatility ${formatPctPlain(s.vol30)}.`;
    }
    return `This is a mock, so answers are canned. Ask about a currency (e.g. "GBP") and I'll quote the numbers on screen. Today's biggest mover: ${pair(biggest.code)} ${formatPct(biggest.change1dPct)}.`;
  }

  return { messages, reply };
}

// ---------------------------------------------------------------------------------------------
// Widgets: one Loadable per widget, so each can be loading, empty or in error on its own.

export function buildWidgets(state: Loadable<FxData>): Widgets {
  const kpiPairs = KPI_QUOTES.map(pair);
  if (state.status !== 'ready') {
    return {
      asOf: state,
      kpis: KPI_QUOTES.map(() => state),
      kpiPairs,
      chart: state,
      rates: state,
      cross: state,
      movers: state,
      range: state,
      fixings: state,
      converter: state,
      chat: state,
    };
  }
  const { series } = state.data;
  const stats = QUOTES.map((q) => currencyStats(q, series[q])).filter((s): s is CurrencyStats => s !== null);
  const statsFor = (q: Quote) => stats.find((s) => s.code === q);
  const ready = <T>(data: T | null | undefined, isEmpty = false): Loadable<T> =>
    data == null || isEmpty ? { status: 'empty' } : { status: 'ready', data };

  const latestDate = stats.map((s) => last(s.points30).date).sort().at(-1);

  const kpis = KPI_QUOTES.map((q): Loadable<Kpi> => {
    const s = statsFor(q);
    if (!s) return { status: 'empty' };
    return ready({
      code: q,
      value: s.rate,
      change1d: s.change1d,
      change1dPct: s.change1dPct,
      pair: pair(q),
      rate: formatRate(s.rate),
      change: {
        value: `${Math.abs(s.change1d).toFixed(4)} (${formatPct(s.change1dPct)})`,
        direction: direction(s.change1d),
      },
    });
  });

  const usd = series[CHART_QUOTE];
  const ranges = [
    chartRange('30', '30D', usd),
    chartRange('90', '90D', usd),
    chartRange('365', '1Y', usd),
  ].filter((r): r is ChartRange => r !== null);

  const rates: Partial<Record<Code, number>> = { EUR: 1, ...Object.fromEntries(stats.map((s) => [s.code, s.rate])) };
  const codes = (['EUR', ...QUOTES] as Code[]).filter((c) => rates[c] !== undefined);

  const crossCodes = CROSS_CODES.filter((c) => rates[c] !== undefined);
  const byMove = [...stats].sort((a, b) => b.change1dPct - a.change1dPct);
  const mover = (s: CurrencyStats): MoverRow => ({ code: s.code, pair: pair(s.code), rate: s.rate, change1dPct: s.change1dPct });
  const fixings = usd
    .slice(-FIXINGS_COUNT - 1)
    .map((p, i, all) => (i === 0 ? null : { date: p.date, label: formatDate(p.date), rate: p.value, change: p.value - all[i - 1].value }))
    .filter((r): r is FixingRow => r !== null)
    .reverse();

  return {
    asOf: ready(
      latestDate
        ? `As of ${formatLongDate(latestDate)}${stats[0] ? ` · 1D vs ${formatDate(stats[0].previous.date)}` : ''} · ${stats.length} currencies`
        : null,
    ),
    kpis,
    kpiPairs,
    chart: ready({ pair: pair(CHART_QUOTE), ranges }, ranges.length === 0),
    rates: ready(
      stats.map((s) => ({
        code: s.code,
        name: CURRENCY_NAMES[s.code],
        rate: s.rate,
        change1dPct: s.change1dPct,
        change30dPct: s.change30dPct,
        change1yPct: s.change1yPct,
        high30: s.high30,
        low30: s.low30,
        vol30: s.vol30,
        points30: s.points30,
      })),
      stats.length === 0,
    ),
    cross: ready(
      {
        codes: crossCodes,
        rows: crossCodes.map((from) => ({
          code: from,
          values: crossCodes.map((to) => {
            const r = from === to ? null : crossRate(rates, from, to);
            return r === null ? null : formatRate(r);
          }),
        })),
      },
      crossCodes.length < 2,
    ),
    movers: ready(
      {
        up: byMove.slice(0, MOVERS_PER_SIDE).filter((s) => s.change1dPct > 0).map(mover),
        down: byMove.slice(-MOVERS_PER_SIDE).reverse().filter((s) => s.change1dPct < 0).map(mover),
      },
      stats.length === 0,
    ),
    range: ready(
      RANGE_QUOTES.map(statsFor)
        .filter((s): s is CurrencyStats => s !== undefined)
        .map((s) => ({
          code: s.code,
          low1y: s.low1y,
          high1y: s.high1y,
          rate: s.rate,
          position: s.high1y === s.low1y ? 50 : ((s.rate - s.low1y) / (s.high1y - s.low1y)) * 100,
        })),
      stats.length === 0,
    ),
    fixings: ready({ pair: pair(CHART_QUOTE), rows: fixings }, fixings.length === 0),
    converter: ready(
      {
        codes,
        convert: (amount: number, from: Code, to: Code) => {
          const rate = crossRate(rates, from, to) ?? 0;
          return { amount: formatAmount(amount), result: formatAmount(amount * rate), rateLine: `1 ${from} = ${formatRate(rate)} ${to}` };
        },
      },
      codes.length < 2,
    ),
    chat: ready(stats.length ? buildChat(stats) : null),
  };
}
