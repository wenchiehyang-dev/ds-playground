// Data for the v3 rebuild. Rates come from the FX dashboard's data layer (live ECB rates via Frankfurter);
// this file only reorders and adds what the v3 design shows: the pair order, more fixings with USD/EUR and Chg %,
// the "as of" line, the three canned assistant turns, and the euro area bond spreads.
import type { ChartPoint } from 'ds-playground';
import {
  buildWidgets,
  chartFor,
  currencyStats,
  formatDate,
  formatPct,
  formatPctPlain,
  formatRate,
  type CurrencyStats,
  type FxData,
  type Kpi,
  type Loadable,
  type Quote,
  QUOTES,
  type Widgets,
} from '../FxDashboard/data';

/** Pair picker order in the v3 design. */
export const PICKER_QUOTES: Quote[] = ['GBP', 'USD', 'CHF', 'JPY', 'CNY', 'SEK'];
/** About a month of fixings: fills the column next to the rates table. */
const FIXINGS_COUNT = 18;

export type FixingRowV3 = { date: string; label: string; rate: number; inverse: number; change: number; changePct: number };

export type ChatTurn = {
  id: string;
  question: string;
  answer: string;
  source: string;
  /** Optional data card under the answer: a pair over 30 days. */
  card?: {
    label: string;
    rate: string;
    change: { value: string; direction: 'up' | 'down' | 'flat' };
    points: ChartPoint[];
    footnote: string;
  };
};

export type ChatV3 = {
  turns: ChatTurn[];
  /** Follow-up chips under the last answer: show a pair in the chart, or ask a question. */
  followUps: ({ label: string; show: Quote } | { label: string; ask: string })[];
  /** Canned answer for a typed question (the mock has no AI). */
  reply: (question: string) => string;
};

export type Spread = {
  country: 'FR' | 'IT' | 'BE' | 'ES';
  name: string;
  bond: string;
  yieldPct: number;
  spreadBps: number;
};

export type SpreadsData = { bundPct: number; rows: Spread[] };

/** One tile of the pair picker: the rate and its 1-day change in % (the tile has no room for the absolute change). */
export type PickerPair = { code: Quote; pair: string; rate: string; change: { value: string; direction: 'up' | 'down' | 'flat' } };

export type V3Widgets = Pick<Widgets, 'rates' | 'movers' | 'range'> & {
  asOf: Loadable<string>;
  /** The next ECB fixing after the latest one, e.g. "Mon 15 Dec, 16:00 CET" (next weekday; TARGET holidays not handled). */
  nextFixing: Loadable<string>;
  kpis: { pair: string; state: Loadable<PickerPair> }[];
  fixings: Loadable<{ pair: string; rows: FixingRowV3[] }>;
  chat: Loadable<ChatV3>;
  spreads: Loadable<SpreadsData>;
};

// Static sample values, not live: 10-year government bond yields, Trading Economics, 11 to 14 Dec 2026.
// The ECB API has no bond yields; a real screen would need a second source.
const SPREADS: SpreadsData = {
  bundPct: 3.12,
  rows: [
    { country: 'FR', name: 'France', bond: 'OAT 10Y', yieldPct: 4.41, spreadBps: 128 },
    { country: 'IT', name: 'Italy', bond: 'BTP 10Y', yieldPct: 4.13, spreadBps: 101 },
    { country: 'BE', name: 'Belgium', bond: 'OLO 10Y', yieldPct: 4.0, spreadBps: 88 },
    { country: 'ES', name: 'Spain', bond: 'Bonos 10Y', yieldPct: 3.66, spreadBps: 54 },
  ],
};

const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const formatLongDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));
const weekdayDate = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
/** The weekday after `iso`, e.g. "Mon 15 Dec". */
function nextWeekday(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  do d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return weekdayDate.format(d).replace(',', '');
}
const pct = (from: number, to: number) => ((to - from) / from) * 100;
const pairOf = (q: Quote) => `EUR/${q}`;
const signed = (n: number, decimals: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(decimals)}`;

export function buildV3(state: Loadable<FxData>): V3Widgets {
  const w = buildWidgets(state);
  const kpis = PICKER_QUOTES.map((q) => {
    const i = w.kpiPairs.indexOf(pairOf(q));
    const k: Loadable<Kpi> = i >= 0 ? w.kpis[i] : { status: 'empty' };
    const picked: Loadable<PickerPair> =
      k.status === 'ready'
        ? { status: 'ready', data: { code: k.data.code, pair: k.data.pair, rate: k.data.rate, change: { value: formatPct(k.data.change1dPct), direction: k.data.change.direction } } }
        : k;
    return { pair: pairOf(q), state: picked };
  });
  if (state.status !== 'ready') {
    return { asOf: state, nextFixing: state, kpis, rates: w.rates, movers: w.movers, range: w.range, fixings: state, chat: state, spreads: state };
  }

  const { series } = state.data;
  const stats = QUOTES.map((q) => currencyStats(q, series[q])).filter((s): s is CurrencyStats => s !== null);
  const latest = stats.map((s) => s.points30.at(-1)?.date ?? '').sort().at(-1);
  const usd = series.USD ?? [];
  const fixings = usd
    .slice(-FIXINGS_COUNT - 1)
    .map((p, i, all): FixingRowV3 | null => {
      if (i === 0) return null;
      const before = all[i - 1].value;
      return { date: p.date, label: formatDate(p.date).replace(' ', '\u00a0'), rate: p.value, inverse: 1 / p.value, change: p.value - before, changePct: pct(before, p.value) };
    })
    .filter((r): r is FixingRowV3 => r !== null)
    .reverse();

  return {
    asOf: latest ? { status: 'ready', data: `As of ${formatLongDate(latest)}, 16:00 CET` } : { status: 'empty' },
    nextFixing: latest ? { status: 'ready', data: `${nextWeekday(latest)}, 16:00 CET` } : { status: 'empty' },
    kpis,
    rates: w.rates,
    movers: w.movers,
    range: w.range,
    fixings: fixings.length ? { status: 'ready', data: { pair: 'EUR/USD', rows: fixings } } : { status: 'empty' },
    chat: buildChat(state, stats, w),
    spreads: { status: 'ready', data: SPREADS },
  };
}

/** The three canned turns of the v3 design, filled with today's numbers so they always match the widgets. */
function buildChat(state: Loadable<FxData>, stats: CurrencyStats[], w: Widgets): Loadable<ChatV3> {
  const usd = stats.find((s) => s.code === 'USD');
  const chf = stats.find((s) => s.code === 'CHF');
  const chart = chartFor(state, 'USD');
  const range90 = chart.status === 'ready' ? chart.data.ranges.find((r) => r.key === '90') : undefined;
  if (!usd || !chf || !range90 || w.chat.status !== 'ready') return { status: 'empty' };
  const reply = w.chat.data.reply;
  const asOf = formatLongDate(usd.points30.at(-1)?.date ?? usd.previous.date);

  // Turn 1: distance from the 90-day high.
  const values90 = range90.points.map((p) => p.value);
  const high90 = Math.max(...values90);
  const low90 = Math.min(...values90);
  const fromHigh = usd.rate - high90;
  const lowNote = usd.rate <= low90 ? ', its lowest fixing in 90 days and' : ',';
  const answer1 =
    fromHigh === 0
      ? `EUR/USD is at ${formatRate(usd.rate)}, its highest fixing in 90 days.`
      : `EUR/USD is at ${formatRate(usd.rate)}${lowNote} ${Math.abs(fromHigh).toFixed(4)} (${formatPct(pct(high90, usd.rate))}) below the 90-day high of ${formatRate(high90)}.`;

  // Turn 2: today, and the biggest mover.
  const biggest = [...stats].sort((a, b) => Math.abs(b.change1dPct) - Math.abs(a.change1dPct))[0];
  const today = (s: CurrencyStats) =>
    s.change1dPct === 0 ? 'unchanged' : `${s.change1dPct > 0 ? 'up' : 'down'} ${Math.abs(s.change1dPct).toFixed(2)}%`;
  const answer2 = `EUR/USD is at ${formatRate(usd.rate)}, ${today(usd)} vs the previous fixing (${formatDate(usd.previous.date)}). The biggest mover of the ${stats.length} ECB currencies is EUR/${biggest.code} at ${formatPct(biggest.change1dPct)}.`;

  // Turn 3: EUR/CHF over 30 days, with a data card. The card's change is the 30-day change, so it matches the chart.
  const base30 = chf.rate / (1 + chf.change30dPct / 100);
  const change30 = chf.rate - base30;
  const dir30 = chf.change30dPct > 0 ? 'up' : chf.change30dPct < 0 ? 'down' : 'flat';
  const sameWay = Math.sign(chf.change30dPct) === Math.sign(chf.change1dPct);
  const answer3 = `EUR/CHF is at ${formatRate(chf.rate)}, ${dir30 === 'flat' ? 'flat' : `${dir30} ${Math.abs(chf.change30dPct).toFixed(2)}%`} over 30 days, ${sameWay ? 'and' : 'though'} ${Math.abs(chf.change1dPct).toFixed(2)}% ${chf.change1dPct < 0 ? 'below' : 'above'} the previous fixing. Its 30-day range is ${formatRate(chf.low30)} to ${formatRate(chf.high30)}, with ${formatPctPlain(chf.vol30)} annualized volatility.`;

  return {
    status: 'ready',
    data: {
      turns: [
        { id: 't1', question: 'How far is EUR/USD from its 90-day high?', answer: answer1, source: `Source: ECB reference rates, ${asOf}` },
        { id: 't2', question: 'How is the euro doing today?', answer: answer2, source: `Source: ECB reference rates, ${asOf}` },
        {
          id: 't3',
          question: 'What about EUR/CHF?',
          answer: answer3,
          source: `Source: ECB reference rates, 30 days to ${asOf}`,
          card: {
            label: 'EUR/CHF · 30 days',
            rate: formatRate(chf.rate),
            change: { value: `${signed(change30, 4)} (${formatPct(chf.change30dPct)})`, direction: dir30 },
            points: chf.points30,
            footnote: `30D low ${formatRate(chf.low30)} · high ${formatRate(chf.high30)} · vol ${formatPctPlain(chf.vol30)}`,
          },
        },
      ],
      followUps: [
        { label: 'Show EUR/CHF on the chart', show: 'CHF' },
        { label: 'Compare with EUR/USD', ask: 'Compare EUR/CHF with EUR/USD' },
      ],
      reply,
    },
  };
}
