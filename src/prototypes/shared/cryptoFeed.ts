// Live crypto prices from Coinbase's public market data: the only free source that changes every few seconds
// and needs no key (16 Dec 2026). Screens on sample prices use this for their crypto rows only; everything else
// stays sample and says so.
//
// Flow:
//   WebSocket wss://ws-feed.exchange.coinbase.com, channel "ticker" (one message per trade, no auth)
//     → latest quote per product, kept outside React
//     → copied into state every FLUSH_MS (the first quote at once), so the screen changes every few seconds
//   REST daily candles (once, on mount) → the last 30 days of closes, for the 30-day trend and change
import { useEffect, useState } from 'react';
import type { ChartPoint } from 'ds-playground';

const FEED = 'wss://ws-feed.exchange.coinbase.com';
/** Daily candles: the Exchange API first, the Advanced Trade public API if that one is unreachable. */
const CANDLES = [
  (product: string) => `https://api.exchange.coinbase.com/products/${product}/candles?granularity=86400`,
  (product: string) => {
    const end = Math.floor(Date.now() / 1000);
    const start = end - 40 * 86_400;
    return `https://api.coinbase.com/api/v3/brokerage/market/products/${product}/candles?start=${start}&end=${end}&granularity=ONE_DAY`;
  },
];

/** How often the screen takes the latest prices. */
export const FLUSH_MS = 3_000;
/** With no price after this long, the screen stops waiting and shows the rows as unavailable (the feed keeps trying). */
const FIRST_QUOTE_TIMEOUT_MS = 5_000;
const RECONNECT_MS = [2_000, 5_000, 10_000, 30_000];

export type CryptoQuote = {
  price: number;
  /** The price 24 hours ago: the base for the 24h change. */
  open24h: number;
  /** Coins traded in the last 24 hours. */
  volume24h: number;
  /** The trade's time. */
  time: Date;
};

export type CryptoFeed = {
  /** connecting = no price yet; live = prices arriving; offline = no price within the timeout, or the feed dropped. */
  status: 'connecting' | 'live' | 'offline';
  quotes: Partial<Record<string, CryptoQuote>>;
  /** Daily closes, oldest first, about 40 days; missing until (or unless) the candles load. */
  history: Partial<Record<string, ChartPoint[]>>;
  /** The latest trade time among the quotes on screen. */
  updatedAt: Date | null;
  /** Every product has a price, or the timeout passed: the screen can stop waiting. */
  settled: boolean;
};

type TickerMessage = { type: 'ticker'; product_id: string; price: string; open_24h: string; volume_24h: string; time: string };

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

async function fetchCloses(product: string, signal: AbortSignal): Promise<ChartPoint[]> {
  for (const url of CANDLES) {
    try {
      const response = await fetch(url(product), { signal });
      if (!response.ok) continue;
      const body: unknown = await response.json();
      // Exchange: [[time, low, high, open, close, volume], …]; Advanced Trade: { candles: [{ start, close }, …] }. Newest first.
      const points = Array.isArray(body)
        ? (body as number[][]).map((c) => ({ date: isoDay(c[0] * 1000), value: c[4] }))
        : ((body as { candles?: { start: string; close: string }[] }).candles ?? []).map((c) => ({
            date: isoDay(Number(c.start) * 1000),
            value: Number(c.close),
          }));
      if (points.length) return points.sort((a, b) => a.date.localeCompare(b.date)).slice(-40);
    } catch (error) {
      if ((error as Error).name === 'AbortError') throw error;
    }
  }
  return [];
}

/** Live prices for Coinbase products (e.g. "BTC-EUR"), taken every FLUSH_MS. */
export function useCryptoFeed(products: readonly string[]): CryptoFeed {
  const key = products.join(',');
  const [feed, setFeed] = useState<CryptoFeed>({ status: 'connecting', quotes: {}, history: {}, updatedAt: null, settled: false });

  useEffect(() => {
    const ids = key.split(',');
    const latest: Record<string, CryptoQuote> = {};
    let dirty = false;
    let socket: WebSocket | null = null;
    let attempt = 0;
    let closed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();

    const flush = () => {
      if (!dirty) return;
      dirty = false;
      const quotes = { ...latest };
      const updatedAt = new Date(Math.max(...Object.values(quotes).map((q) => q.time.getTime())));
      const all = ids.every((id) => id in quotes);
      setFeed((f) => ({ ...f, status: 'live', quotes, updatedAt, settled: f.settled || all }));
    };

    const connect = () => {
      socket = new WebSocket(FEED);
      socket.onopen = () => {
        attempt = 0;
        socket?.send(JSON.stringify({ type: 'subscribe', product_ids: ids, channels: ['ticker'] }));
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(String(event.data)) as TickerMessage | { type: string };
        if (message.type !== 'ticker') return;
        const m = message as TickerMessage;
        const first = !(m.product_id in latest);
        latest[m.product_id] = { price: Number(m.price), open24h: Number(m.open_24h), volume24h: Number(m.volume_24h), time: new Date(m.time) };
        dirty = true;
        if (first) flush();
      };
      socket.onclose = () => {
        if (closed) return;
        setFeed((f) => ({ ...f, status: 'offline' }));
        reconnectTimer = setTimeout(connect, RECONNECT_MS[Math.min(attempt++, RECONNECT_MS.length - 1)]);
      };
    };

    connect();
    const flushTimer = setInterval(flush, FLUSH_MS);
    const firstQuoteTimer = setTimeout(
      () => setFeed((f) => ({ ...f, status: f.status === 'connecting' ? 'offline' : f.status, settled: true })),
      FIRST_QUOTE_TIMEOUT_MS,
    );

    Promise.all(ids.map((id) => fetchCloses(id, controller.signal).then((points) => [id, points] as const)))
      .then((entries) => {
        const history = Object.fromEntries(entries.filter(([, points]) => points.length > 1));
        setFeed((f) => ({ ...f, history }));
      })
      .catch(() => {});

    return () => {
      closed = true;
      controller.abort();
      clearInterval(flushTimer);
      clearTimeout(firstQuoteTimer);
      clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [key]);

  return feed;
}
