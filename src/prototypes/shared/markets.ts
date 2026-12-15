// Sample market catalog for the screens without a live source (Equity indices, News): one set of numbers that
// agrees with the Watchlist.
// Illustrative values as of the close on Mon 14 Dec 2026: not live, not advice. Symbols overlapping the Watchlist
// (ASML, LVMH, Siemens, Novo Nordisk, SAP, Allianz, the indices) use its numbers.
import { Coins, Droplet } from 'lucide-react';
import asmlLogo from '../../assets/logos/asml.svg';
import lvmhLogo from '../../assets/logos/lvmh.svg';
import siemensLogo from '../../assets/logos/siemens.svg';
import allianzLogo from '../../assets/logos/allianz.svg';
import sapLogo from '../../assets/logos/sap.svg';
import type { Logo } from './widgets';

export type Kind = 'stock' | 'index';

export type Instrument = {
  symbol: string;
  name: string;
  kind: Kind;
  /** Exchange and currency or unit, e.g. "Xetra · EUR". */
  venue: string;
  logo?: Logo;
  last: number;
  /** 1-day, 30-day and year-to-date change, in %. */
  d1: number;
  d30: number;
  ytd: number;
  decimals: number;
  volume?: number;
};

export const INDICES: Instrument[] = [
  { symbol: 'SX5E', name: 'Euro Stoxx 50', kind: 'index', venue: 'Stoxx · points', logo: { flags: ['EU'] }, last: 5184.32, d1: -0.32, d30: 1.8, ytd: 6.12, decimals: 2 },
  { symbol: 'DAX', name: 'DAX', kind: 'index', venue: 'Deutsche Börse · points', logo: { flags: ['DE'] }, last: 20412.88, d1: 0.28, d30: 2.3, ytd: 11.42, decimals: 2 },
  { symbol: 'PX1', name: 'CAC 40', kind: 'index', venue: 'Euronext Paris · points', logo: { flags: ['FR'] }, last: 7428.15, d1: -0.45, d30: -0.9, ytd: 1.18, decimals: 2 },
  { symbol: 'FTSEMIB', name: 'FTSE MIB', kind: 'index', venue: 'Borsa Italiana · points', logo: { flags: ['IT'] }, last: 34120.5, d1: 0.41, d30: 2.9, ytd: 9.84, decimals: 2 },
  { symbol: 'IBEX', name: 'IBEX 35', kind: 'index', venue: 'BME · points', logo: { flags: ['ES'] }, last: 11845.2, d1: 0.63, d30: 3.4, ytd: 14.21, decimals: 2 },
  { symbol: 'SMI', name: 'SMI', kind: 'index', venue: 'SIX · points', logo: { flags: ['CH'] }, last: 11930.6, d1: -0.12, d30: -1.4, ytd: 3.92, decimals: 2 },
  { symbol: 'UKX', name: 'FTSE 100', kind: 'index', venue: 'LSE · points', logo: { flags: ['GB'] }, last: 8264.7, d1: 0.18, d30: 0.7, ytd: 6.83, decimals: 2 },
  { symbol: 'SPX', name: 'S&P 500', kind: 'index', venue: 'NYSE · points', logo: { flags: ['US'] }, last: 6042.1, d1: 0.21, d30: 2.6, ytd: 12.94, decimals: 2 },
];

export type Stock = Instrument & { sector: string; country: string; capBn: number; pe: number; divYield: number };

const stock = (s: Omit<Stock, 'kind' | 'decimals'>): Stock => ({ ...s, kind: 'stock', decimals: 2 });

export const STOCKS: Stock[] = [
  stock({ symbol: 'ASML', name: 'ASML Holding', venue: 'Euronext Amsterdam · EUR', logo: { src: asmlLogo }, last: 642.3, d1: 2.42, d30: 6.8, ytd: -3.4, sector: 'Technology', country: 'NL', capBn: 252.1, pe: 33.1, divYield: 1.0, volume: 1_240_000 }),
  stock({ symbol: 'SAP', name: 'SAP', venue: 'Xetra · EUR', logo: { src: sapLogo }, last: 231.85, d1: -0.58, d30: -3.1, ytd: 18.2, sector: 'Technology', country: 'DE', capBn: 284.6, pe: 41.5, divYield: 1.0, volume: 1_870_000 }),
  stock({ symbol: 'IFX', name: 'Infineon', venue: 'Xetra · EUR', last: 34.15, d1: 1.36, d30: 4.2, ytd: -1.1, sector: 'Technology', country: 'DE', capBn: 44.6, pe: 24.8, divYield: 1.0, volume: 6_420_000 }),
  stock({ symbol: 'ADYEN', name: 'Adyen', venue: 'Euronext Amsterdam · EUR', last: 1462.0, d1: 1.88, d30: 7.4, ytd: 24.5, sector: 'Technology', country: 'NL', capBn: 45.9, pe: 49.2, divYield: 0, volume: 182_000 }),
  stock({ symbol: 'MC', name: 'LVMH', venue: 'Euronext Paris · EUR', logo: { src: lvmhLogo }, last: 588.4, d1: -2.24, d30: -7.5, ytd: -18.6, sector: 'Consumer', country: 'FR', capBn: 294.2, pe: 21.4, divYield: 2.2, volume: 612_000 }),
  stock({ symbol: 'RMS', name: 'Hermès', venue: 'Euronext Paris · EUR', last: 2318.0, d1: -0.95, d30: -2.8, ytd: 12.1, sector: 'Consumer', country: 'FR', capBn: 244.7, pe: 50.3, divYield: 0.7, volume: 64_000 }),
  stock({ symbol: 'OR', name: "L'Oréal", venue: 'Euronext Paris · EUR', last: 338.9, d1: -0.47, d30: -1.9, ytd: -24.8, sector: 'Consumer', country: 'FR', capBn: 181.2, pe: 27.9, divYield: 2.1, volume: 402_000 }),
  stock({ symbol: 'NESN', name: 'Nestlé', venue: 'SIX · CHF', last: 76.3, d1: -0.65, d30: -3.6, ytd: -26.4, sector: 'Consumer', country: 'CH', capBn: 205.4, pe: 17.2, divYield: 3.9, volume: 4_810_000 }),
  stock({ symbol: 'SIE', name: 'Siemens', venue: 'Xetra · EUR', logo: { src: siemensLogo }, last: 188.4, d1: -1.91, d30: 1.2, ytd: 11.0, sector: 'Industrials', country: 'DE', capBn: 150.7, pe: 18.6, divYield: 2.8, volume: 1_430_000 }),
  stock({ symbol: 'SU', name: 'Schneider Electric', venue: 'Euronext Paris · EUR', last: 241.6, d1: 1.12, d30: 3.9, ytd: 32.9, sector: 'Industrials', country: 'FR', capBn: 138.5, pe: 29.4, divYield: 1.6, volume: 712_000 }),
  stock({ symbol: 'AIR', name: 'Airbus', venue: 'Euronext Paris · EUR', last: 158.3, d1: 0.95, d30: 2.4, ytd: 13.3, sector: 'Industrials', country: 'FR', capBn: 125.1, pe: 27.0, divYield: 1.1, volume: 1_020_000 }),
  stock({ symbol: 'RHM', name: 'Rheinmetall', venue: 'Xetra · EUR', last: 612.4, d1: 2.05, d30: 9.8, ytd: 112.5, sector: 'Industrials', country: 'DE', capBn: 26.6, pe: 38.7, divYield: 1.3, volume: 298_000 }),
  stock({ symbol: 'ENR', name: 'Siemens Energy', venue: 'Xetra · EUR', last: 52.1, d1: 3.12, d30: 12.6, ytd: 334.2, sector: 'Industrials', country: 'DE', capBn: 41.6, pe: 61.2, divYield: 0, volume: 5_960_000 }),
  stock({ symbol: 'NOVO B', name: 'Novo Nordisk', venue: 'Nasdaq Copenhagen · DKK', last: 412.5, d1: 1.65, d30: -9.4, ytd: -42.7, sector: 'Health care', country: 'DK', capBn: 245.9, pe: 22.1, divYield: 2.4, volume: 3_210_000 }),
  stock({ symbol: 'ROG', name: 'Roche', venue: 'SIX · CHF', last: 268.1, d1: 0.15, d30: 1.8, ytd: 3.2, sector: 'Health care', country: 'CH', capBn: 228.4, pe: 16.4, divYield: 3.6, volume: 1_160_000 }),
  stock({ symbol: 'SAN', name: 'Sanofi', venue: 'Euronext Paris · EUR', last: 92.4, d1: -0.22, d30: -0.6, ytd: 2.9, sector: 'Health care', country: 'FR', capBn: 116.3, pe: 12.8, divYield: 4.3, volume: 1_540_000 }),
  stock({ symbol: 'ALV', name: 'Allianz', venue: 'Xetra · EUR', logo: { src: allianzLogo }, last: 318.7, d1: -0.38, d30: 0.9, ytd: 17.8, sector: 'Financials', country: 'DE', capBn: 123.6, pe: 12.4, divYield: 4.8, volume: 540_000 }),
  stock({ symbol: 'BNP', name: 'BNP Paribas', venue: 'Euronext Paris · EUR', last: 61.85, d1: 1.4, d30: 2.2, ytd: -1.2, sector: 'Financials', country: 'FR', capBn: 70.1, pe: 6.9, divYield: 7.6, volume: 2_870_000 }),
  stock({ symbol: 'ISP', name: 'Intesa Sanpaolo', venue: 'Borsa Italiana · EUR', last: 3.88, d1: 0.91, d30: 3.1, ytd: 46.8, sector: 'Financials', country: 'IT', capBn: 69.0, pe: 7.8, divYield: 8.1, volume: 58_200_000 }),
  stock({ symbol: 'TTE', name: 'TotalEnergies', venue: 'Euronext Paris · EUR', last: 55.2, d1: 0.84, d30: -2.4, ytd: -10.4, sector: 'Energy', country: 'FR', capBn: 124.2, pe: 7.6, divYield: 5.9, volume: 4_210_000 }),
  stock({ symbol: 'IBE', name: 'Iberdrola', venue: 'BME · EUR', last: 13.62, d1: 0.3, d30: 1.4, ytd: 14.7, sector: 'Utilities', country: 'ES', capBn: 87.6, pe: 15.9, divYield: 4.4, volume: 9_640_000 }),
  stock({ symbol: 'ENEL', name: 'Enel', venue: 'Borsa Italiana · EUR', last: 6.92, d1: 0.58, d30: 0.8, ytd: 2.8, sector: 'Utilities', country: 'IT', capBn: 70.4, pe: 10.9, divYield: 6.5, volume: 21_300_000 }),
  stock({ symbol: 'DTE', name: 'Deutsche Telekom', venue: 'Xetra · EUR', last: 29.48, d1: 0.2, d30: 1.6, ytd: 35.5, sector: 'Telecom', country: 'DE', capBn: 146.9, pe: 14.2, divYield: 2.9, volume: 7_850_000 }),
  stock({ symbol: 'MBG', name: 'Mercedes-Benz', venue: 'Xetra · EUR', last: 54.8, d1: -1.05, d30: -4.2, ytd: -12.4, sector: 'Consumer', country: 'DE', capBn: 52.8, pe: 5.9, divYield: 9.8, volume: 3_120_000 }),
];

// --- News and calendar ----------------------------------------------------------------------------------

export type Topic = 'Markets' | 'FX' | 'Rates' | 'Companies' | 'Commodities';
export type NewsStory = { id: string; topic: Topic; symbol: string; logo?: Logo; when: string; minutesAgo: number; source: string; headline: string; summary: string };

const DESK = 'Newsdesk (sample)';

/** Made-up headlines from a fictional desk, newest first. */
export const NEWS: NewsStory[] = [
  { id: 'a1', topic: 'Companies', symbol: 'ASML', logo: { src: asmlLogo }, when: '3 h ago', minutesAgo: 180, source: DESK, headline: 'ASML climbs 2.4% as chip equipment orders beat forecasts; shares near €645', summary: 'Bookings for the quarter came in above the average estimate, led by EUV tools. The stock closed at €642.30, 0.4% under the €645 alert level.' },
  { id: 'a2', topic: 'FX', symbol: 'EUR/USD', logo: { flags: ['EU', 'US'] }, when: '4 h ago', minutesAgo: 240, source: DESK, headline: 'Euro slips 0.6% against the dollar after the Fed cut leaves US yields higher than expected', summary: 'EUR/USD closed at 1.0754. Two-year spreads moved 6 bps in the dollar’s favor over the week.' },
  { id: 'a3', topic: 'Rates', symbol: 'OAT 10Y', logo: { flags: ['FR'] }, when: '5 h ago', minutesAgo: 300, source: DESK, headline: 'French 10-year spread widens to 128 bps over Bunds ahead of budget vote', summary: 'The OAT 10Y yield rose 5 bps to 4.41%, the widest spread to the Bund since the summer.' },
  { id: 'a4', topic: 'Commodities', symbol: 'BRN G7', logo: { icon: Droplet }, when: '6 h ago', minutesAgo: 360, source: DESK, headline: 'Brent falls toward $72 as OPEC+ output talk weighs on crude', summary: 'The February contract settled at $71.84, down 1.6% on the day and 4.8% over 30 days.' },
  { id: 'a5', topic: 'Markets', symbol: 'SX5E', logo: { flags: ['EU'] }, when: '7 h ago', minutesAgo: 420, source: DESK, headline: 'Euro Stoxx 50 ends slightly lower as luxury drags; tech and defense gain', summary: 'LVMH fell 2.2% while ASML and Rheinmetall rose. The index closed at 5,184.32.' },
  { id: 'a6', topic: 'Rates', symbol: 'ECB', logo: { flags: ['EU'] }, when: 'Yesterday', minutesAgo: 1440, source: DESK, headline: 'ECB speakers signal a long hold at 2.00% as inflation settles near target', summary: 'Markets price an 18% chance of a cut at the February meeting.' },
  { id: 'a7', topic: 'Companies', symbol: 'MC', logo: { src: lvmhLogo }, when: 'Yesterday', minutesAgo: 1500, source: DESK, headline: 'LVMH under pressure as Asian luxury demand stays soft into year-end', summary: 'The shares are down 18.6% this year, the weakest in the Euro Stoxx 50 consumer group.' },
  { id: 'a8', topic: 'FX', symbol: 'EUR/CHF', logo: { flags: ['EU', 'CH'] }, when: 'Yesterday', minutesAgo: 1560, source: DESK, headline: 'Franc steady near 0.93 per euro as SNB keeps rates at zero', summary: 'EUR/CHF moved less than 0.5% over 30 days; one-month implied volatility is near its 1-year low.' },
  { id: 'a9', topic: 'Commodities', symbol: 'GC G7', logo: { icon: Coins }, when: '2 days ago', minutesAgo: 2880, source: DESK, headline: 'Gold edges toward $2,700 as central bank buying continues', summary: 'February gold settled at $2,687.40, up 30% this year.' },
  { id: 'a10', topic: 'Markets', symbol: 'DAX', logo: { flags: ['DE'] }, when: '2 days ago', minutesAgo: 2940, source: DESK, headline: 'DAX holds above 20,400 with industrials leading the year', summary: 'Siemens Energy and Rheinmetall remain the index’s best performers in 2026.' },
  { id: 'a11', topic: 'Companies', symbol: 'SAP', logo: { src: sapLogo }, when: '3 days ago', minutesAgo: 4320, source: DESK, headline: 'SAP slips after cloud backlog growth slows for a second quarter', summary: 'The shares are 0.9% above the €230 alert level after a 3.1% fall over 30 days.' },
  { id: 'a12', topic: 'FX', symbol: 'EUR/SEK', when: '3 days ago', minutesAgo: 4380, source: DESK, headline: 'Krona firms as Riksbank holds at 1.75% and signals patience', summary: 'EUR/SEK has fallen for three weeks in a row.' },
];

export type CalendarEvent = { id: string; day: string; time: string; region: 'DE' | 'EU' | 'GB' | 'JP'; event: string; consensus?: string; previous?: string };

export const EVENTS: CalendarEvent[] = [
  { id: 'e1', day: 'Tue 15 Dec', time: '11:00', region: 'DE', event: 'ZEW economic sentiment', consensus: '8.5', previous: '7.4' },
  { id: 'e2', day: 'Wed 16 Dec', time: '11:00', region: 'EU', event: 'Euro area CPI, final (y/y)', consensus: '2.1%', previous: '2.0%' },
  { id: 'e3', day: 'Thu 17 Dec', time: '13:00', region: 'GB', event: 'Bank of England rate decision', consensus: '3.50%', previous: '3.75%' },
  { id: 'e4', day: 'Thu 17 Dec', time: '10:00', region: 'DE', event: 'Ifo business climate', consensus: '86.2', previous: '85.9' },
  { id: 'e5', day: 'Fri 18 Dec', time: '04:00', region: 'JP', event: 'Bank of Japan rate decision', consensus: '0.75%', previous: '0.75%' },
];
