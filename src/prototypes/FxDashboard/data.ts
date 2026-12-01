// All data for the FX dashboard: fetching, calculations, formatting and the mocked chat script.
// Components never fetch or calculate; they get props built here.
//
// Flow:
//   Frankfurter API (ECB provider, 1 request)
//     → fetchFxData()      raw series per currency, oldest first
//     → useFxData()        Loadable<FxData> (loading | error | empty | ready) + retry
//     → buildWidgets()     one Loadable per widget (KPIs, chart, table, sparklines, converter, chat)
//     → FxDashboardView    passes each widget its own Loadable as props

import { useCallback, useEffect, useState } from 'react';
import type { ChartPoint } from 'ds-playground';

const API = 'https://api.frankfurter.dev/v2';

// ---------------------------------------------------------------------------------------------
// Currencies

export const QUOTES = ['USD', 'GBP', 'CHF', 'JPY', 'CNY', 'SEK', 'NOK', 'PLN'] as const;
export type Quote = (typeof QUOTES)[number];
export type Code = 'EUR' | Quote;

export const CURRENCY_NAMES: Record<Code, string> = {
  EUR: 'Euro',
  USD: 'US dollar',
  GBP: 'British pound',
  CHF: 'Swiss franc',
  JPY: 'Japanese yen',
  CNY: 'Chinese yuan',
  SEK: 'Swedish krona',
  NOK: 'Norwegian krone',
  PLN: 'Polish złoty',
};

const KPI_QUOTES: Quote[] = ['USD', 'GBP', 'CHF', 'JPY'];
const CHART_QUOTE: Quote = 'USD';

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
  pair: string;
  /** Today's rate, 4 decimals. */
  rate: string;
  /** For Stat's change line, e.g. "0.0018 (−0.16%)". */
  change: { value: string; direction: 'up' | 'down' | 'flat' };
  /** Date of the previous fixing the change is measured against. */
  previousDate: string;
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

export type TableRow = {
  code: Quote;
  name: string;
  rate: number;
  change1dPct: number;
  change30dPct: number;
  high30: number;
  low30: number;
};

export type SparkRow = {
  code: Quote;
  pair: string;
  rate: string;
  change30dPct: number;
  points: ChartPoint[];
};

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
  asOf: Loadable<string>;
  kpis: Loadable<Kpi>[];
  kpiPairs: string[];
  chart: Loadable<ChartData>;
  table: Loadable<TableRow[]>;
  sparklines: Loadable<SparkRow[]>;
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

/**
 * One request: ECB reference rates (business days only, so "1-day change" = vs the previous fixing),
 * base EUR, all 8 quotes, ~380 days back so the 365-day range has a starting point.
 */
export async function fetchFxData(signal?: AbortSignal): Promise<FxData> {
  const url = `${API}/providers/ecb/rates?from=${isoDaysAgo(380)}&quotes=${QUOTES.join(',')}`;
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new Error("Couldn't reach the rates service. Check your connection.", { cause: error });
  }
  if (!response.ok) throw new Error(`The rates service answered ${response.status}.`);
  const rows = (await response.json()) as ApiRate[];

  const series = Object.fromEntries(QUOTES.map((q) => [q, [] as ChartPoint[]])) as Record<Quote, ChartPoint[]>;
  for (const row of rows) {
    if (row.base === 'EUR' && row.quote in series) series[row.quote as Quote].push({ date: row.date, value: row.rate });
  }
  for (const q of QUOTES) series[q].sort((a, b) => a.date.localeCompare(b.date));
  return { series };
}

/** Fetches once on mount; `retry` fetches again. */
export function useFxData(): { state: Loadable<FxData>; retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Loadable<FxData>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetchFxData(controller.signal)
      .then((data) => {
        const hasData = QUOTES.some((q) => data.series[q].length > 0);
        setState(hasData ? { status: 'ready', data } : { status: 'empty' });
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', message: error.message });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}

// ---------------------------------------------------------------------------------------------
// Formatting

const MINUS = '−';
export const formatRate = (n: number) => n.toFixed(4);
const formatAmount = (n: number) =>
  n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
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
  high30: number;
  low30: number;
  points30: ChartPoint[];
};

/** Everything the widgets need for one currency, or null with fewer than 2 points. */
export function currencyStats(code: Quote, points: ChartPoint[]): CurrencyStats | null {
  if (points.length < 2) return null;
  const latest = last(points);
  const previous = points[points.length - 2];
  const points30 = window(points, 30);
  const values30 = points30.map((p) => p.value);
  return {
    code,
    rate: latest.value,
    previous,
    change1d: latest.value - previous.value,
    change1dPct: pct(previous.value, latest.value),
    change30dPct: pct(pointDaysBefore(points, 30).value, latest.value),
    high30: Math.max(...values30),
    low30: Math.min(...values30),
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

/** Cross rate via EUR: 1 `from` = rate `to`. */
function crossRate(rates: Record<Code, number>, from: Code, to: Code) {
  return rates[to] / rates[from];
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
  const chf = byCode.CHF ?? stats[0];

  const messages: ChatMessage[] = [
    { id: 'u1', role: 'user', text: 'How is the euro doing today?' },
    {
      id: 'a1',
      role: 'assistant',
      text: `${byCode.USD ? describeToday(byCode.USD) : ''} The biggest mover is ${pair(biggest.code)} at ${formatPct(biggest.change1dPct)}.`.trim(),
    },
    { id: 'u2', role: 'user', text: `What about ${pair(chf.code)}?` },
    {
      id: 'a2',
      role: 'assistant',
      text: `${describeToday(chf)} Over 30 days it traded between ${formatRate(chf.low30)} and ${formatRate(chf.high30)} (${formatPct(chf.change30dPct)}).`,
    },
    { id: 'u3', role: 'user', text: 'Which currency moved most this month?' },
    {
      id: 'a3',
      role: 'assistant',
      text: `Against the euro, ${best30.code} weakened most: ${pair(best30.code)} ${formatPct(best30.change30dPct)} in 30 days. ${worst30.code} strengthened most: ${pair(worst30.code)} ${formatPct(worst30.change30dPct)}.`,
    },
  ];

  function reply(question: string) {
    const mentioned = QUOTES.find((q) => new RegExp(`\\b${q}\\b`, 'i').test(question));
    const s = mentioned ? byCode[mentioned] : undefined;
    if (s) {
      return `${describeToday(s)} 30-day range ${formatRate(s.low30)}–${formatRate(s.high30)}, ${formatPct(s.change30dPct)} over 30 days.`;
    }
    return `This is a mock, so answers are canned. Ask about a currency (e.g. "GBP") and I'll quote the numbers on screen. Today's biggest mover: ${pair(biggest.code)} ${formatPct(biggest.change1dPct)}.`;
  }

  return { messages, reply };
}

// ---------------------------------------------------------------------------------------------
// Widgets: one Loadable per widget, so each can be loading, empty or in error on its own.

function same<T>(state: Loadable<FxData>): Loadable<T> | null {
  return state.status === 'ready' ? null : state;
}

export function buildWidgets(state: Loadable<FxData>): Widgets {
  const kpiPairs = KPI_QUOTES.map(pair);
  const passthrough = same<never>(state);
  if (passthrough) {
    return {
      asOf: passthrough,
      kpis: KPI_QUOTES.map(() => passthrough),
      kpiPairs,
      chart: passthrough,
      table: passthrough,
      sparklines: passthrough,
      converter: passthrough,
      chat: passthrough,
    };
  }
  const { series } = (state as { status: 'ready'; data: FxData }).data;
  const stats = QUOTES.map((q) => currencyStats(q, series[q])).filter((s): s is CurrencyStats => s !== null);
  const statsFor = (q: Quote) => stats.find((s) => s.code === q);
  const ready = <T>(data: T | null | undefined, isEmpty = false): Loadable<T> =>
    data == null || isEmpty ? { status: 'empty' } : { status: 'ready', data };

  const latestDate = stats.map((s) => last(s.points30).date).sort().at(-1);

  const kpis = KPI_QUOTES.map((q): Loadable<Kpi> => {
    const s = statsFor(q);
    if (!s) return { status: 'empty' };
    return ready({
      pair: pair(q),
      rate: formatRate(s.rate),
      change: {
        value: `${Math.abs(s.change1d).toFixed(4)} (${formatPct(s.change1dPct)})`,
        direction: direction(s.change1d),
      },
      previousDate: formatDate(s.previous.date),
    });
  });

  const usd = series[CHART_QUOTE];
  const ranges = [
    chartRange('30', '30D', usd),
    chartRange('90', '90D', usd),
    chartRange('365', '1Y', usd),
  ].filter((r): r is ChartRange => r !== null);

  const rates = { EUR: 1, ...Object.fromEntries(stats.map((s) => [s.code, s.rate])) } as Record<Code, number>;
  const codes = (['EUR', ...QUOTES] as Code[]).filter((c) => rates[c] !== undefined);

  return {
    asOf: ready(latestDate ? formatLongDate(latestDate) : null),
    kpis,
    kpiPairs,
    chart: ready({ pair: pair(CHART_QUOTE), ranges }, ranges.length === 0),
    table: ready(
      stats.map((s) => ({
        code: s.code,
        name: CURRENCY_NAMES[s.code],
        rate: s.rate,
        change1dPct: s.change1dPct,
        change30dPct: s.change30dPct,
        high30: s.high30,
        low30: s.low30,
      })),
      stats.length === 0,
    ),
    sparklines: ready(
      stats.map((s) => ({
        code: s.code,
        pair: pair(s.code),
        rate: formatRate(s.rate),
        change30dPct: s.change30dPct,
        points: s.points30,
      })),
      stats.length === 0,
    ),
    converter: ready(
      {
        codes,
        convert: (amount: number, from: Code, to: Code) => {
          const rate = crossRate(rates, from, to);
          return { amount: formatAmount(amount), result: formatAmount(amount * rate), rateLine: `1 ${from} = ${formatRate(rate)} ${to}` };
        },
      },
      codes.length < 2,
    ),
    chat: ready(stats.length ? buildChat(stats) : null),
  };
}
