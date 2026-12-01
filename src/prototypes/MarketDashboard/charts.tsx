import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from './data';
import styles from './MarketDashboard.module.css';

// Local to this prototype (not in the design system yet). Plain SVG so strokes and
// fills use tokens: --color-dataviz-primary for the main series (line + a 24%->0% vertical gradient area),
// --color-dataviz-grid for gridlines, --color-dataviz-muted for the crosshair.

const VIEW_W = 1000;
const VIEW_H = 300;

const last = <T,>(items: T[]): T => items[items.length - 1];

/** 4–6 round tick values covering [min, max]. */
function niceTicks(min: number, max: number, target = 5) {
  const span = max - min || Math.abs(max) * 0.01 || 1;
  const raw = span / (target - 1);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / magnitude;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(10)));
  return ticks;
}

const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Month starts; for short ranges (under 2 months), Mondays instead. */
function xTicks(points: Point[]) {
  const months: { index: number; label: string }[] = [];
  points.forEach((p, i) => {
    if (i > 0 && p.date.slice(0, 7) !== points[i - 1].date.slice(0, 7)) {
      months.push({ index: i, label: monthFormat.format(new Date(`${p.date}T00:00:00Z`)) });
    }
  });
  if (months.length >= 2) return months;
  return points
    .map((p, index) => ({ p, index }))
    .filter(({ p, index }) => index > 0 && new Date(`${p.date}T00:00:00Z`).getUTCDay() === 1)
    .map(({ p, index }) => ({ index, label: dayFormat.format(new Date(`${p.date}T00:00:00Z`)) }));
}

function linePath(values: number[], width: number, y: (v: number) => number) {
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
}

type LineChartProps = {
  points: Point[];
  /** Accessible name, e.g. "EUR/USD, last 90 days". */
  label: string;
  formatValue: (n: number) => string;
  formatDate: (iso: string) => string;
};

/** Main-series line with gradient area fill, 4–6 gridlines with y labels, month ticks, hover crosshair + tooltip. */
export function LineChart({ points, label, formatValue, formatDate }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const gradientId = `area${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`; // safe inside url(#…)
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const ticks = niceTicks(min, max);
  const lo = ticks[0];
  const hi = last(ticks);
  const yFraction = (v: number) => (hi - v) / (hi - lo || 1);
  const y = (v: number) => yFraction(v) * VIEW_H;
  const xPct = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * 100 : 0);
  const path = linePath(values, VIEW_W, y);
  const area = `${path} L${VIEW_W},${VIEW_H} L0,${VIEW_H} Z`;
  const months = xTicks(points);
  const lastPoint = last(points);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    setActive(Math.round(fraction * (points.length - 1)));
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const from = active ?? points.length - 1;
    setActive(Math.min(Math.max(from + (event.key === 'ArrowLeft' ? -1 : 1), 0), points.length - 1));
  }

  const tooltipAlign = active === null ? '' : xPct(active) < 15 ? styles.tooltipStart : xPct(active) > 85 ? styles.tooltipEnd : '';

  return (
    <figure className={styles.chart}>
      <div className={styles.yAxis} aria-hidden="true">
        {ticks.map((v) => (
          <span key={v} className={styles.axisLabel} style={{ top: `${yFraction(v) * 100}%` }}>
            {formatValue(v)}
          </span>
        ))}
      </div>

      <div
        className={styles.plot}
        role="img"
        aria-label={`${label}. From ${formatValue(values[0])} on ${formatDate(points[0].date)} to ${formatValue(lastPoint.value)} on ${formatDate(lastPoint.date)}. Low ${formatValue(min)}, high ${formatValue(max)}. Use arrow keys to read values.`}
        tabIndex={0}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
      >
        {ticks.map((v) => (
          <div key={v} className={styles.gridline} style={{ top: `${yFraction(v) * 100}%` }} />
        ))}
        <svg className={styles.svg} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.areaStop} stopOpacity={0.24} />
              <stop offset="100%" className={styles.areaStop} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradientId})`} />
          <path d={path} className={styles.line} vectorEffect="non-scaling-stroke" />
        </svg>
        {active !== null && (
          <>
            <div className={styles.crosshair} style={{ left: `${xPct(active)}%` }} />
            <div
              className={styles.marker}
              style={{ left: `${xPct(active)}%`, top: `${yFraction(points[active].value) * 100}%` }}
            />
            <div className={[styles.tooltip, tooltipAlign].join(' ')} style={{ left: `${xPct(active)}%` }} aria-live="polite">
              <span className={styles.tooltipDate}>{formatDate(points[active].date)}</span>
              <strong>{formatValue(points[active].value)}</strong>
            </div>
          </>
        )}
      </div>

      <div className={styles.xAxis} aria-hidden="true">
        {months.map((m) => (
          <span key={m.index} className={styles.xTick} style={{ left: `${xPct(m.index)}%` }}>
            {m.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

type SparklineProps = {
  values: number[];
  /** primary = the brand's main data color; up/down = change colors (only when the line shows a change). */
  tone: 'primary' | 'up' | 'down' | 'flat';
  /** Accessible name, e.g. "EUR/USD 30-day trend". */
  label: string;
};

/** Small trend line without axes. */
export function Sparkline({ values, tone, label }: SparklineProps) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const y = (v: number) => 28 - ((v - min) / span) * 26;
  const toneClass = { primary: styles.sparkPrimary, up: styles.sparkUp, down: styles.sparkDown, flat: styles.sparkFlat }[tone];
  return (
    <svg className={[styles.sparkline, toneClass].join(' ')} viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={label}>
      <path d={linePath(values, 100, y)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
