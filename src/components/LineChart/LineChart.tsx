import { useEffect, useId, useRef, useState } from 'react';
import styles from './LineChart.module.css';

export type ChartPoint = {
  /** ISO date, e.g. "2026-12-01". */
  date: string;
  value: number;
};

export type LineChartProps = {
  /** The series, oldest first. Needs at least 2 points; show an empty state otherwise. */
  points: ChartPoint[];
  /** Series name: labels the line at its end and names the chart for screen readers, e.g. "EUR/USD". */
  label: string;
  /** Formats values on the y-axis and the end label. Defaults to 4 decimals (FX rates). */
  formatValue?: (value: number) => string;
  /** Chart height in px. The width fills the container. */
  height?: number;
  /**
   * left (default) = value labels on the left, the series named at its end.
   * right = value labels on the right (trading style), and the last value as a tag on that axis with a dashed
   * line across the plot. For a chart whose title already names the series.
   */
  valueAxis?: 'left' | 'right';
};

const PAD_LEFT_AXIS = { top: 8, right: 64, bottom: 20, left: 52 };
const PAD_RIGHT_AXIS = { top: 8, right: 60, bottom: 20, left: 4 };
const TAG_HEIGHT = 16;
const fourDecimals = (value: number) => value.toFixed(4);
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Round values covering [min, max]: about `target` intervals, so the line uses most of the height. */
function niceTicks(min: number, max: number, target: number) {
  const span = max - min || Math.abs(max) * 0.01 || 1;
  const raw = span / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / magnitude;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude;
  const ticks: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + step / 2; v += step) {
    ticks.push(Number(v.toFixed(10)));
  }
  return ticks;
}

/** Month starts for long ranges (every 2nd month past 6), Mondays for short ones. */
function xTicks(points: ChartPoint[]) {
  const months = points
    .map((p, index) => ({ p, index }))
    .filter(({ p, index }) => index > 0 && p.date.slice(0, 7) !== points[index - 1].date.slice(0, 7))
    .map(({ p, index }) => {
      const d = utc(p.date);
      const month = monthFormat.format(d);
      return { index, label: d.getUTCMonth() === 0 ? `${month} ${String(d.getUTCFullYear()).slice(2)}` : month };
    });
  if (months.length > 6) return months.filter((_, i) => i % 2 === 1);
  if (months.length >= 2) return months;
  return points
    .map((p, index) => ({ p, index }))
    .filter(({ p, index }) => index > 0 && utc(p.date).getUTCDay() === 1)
    .map(({ p, index }) => ({ index, label: dayFormat.format(utc(p.date)) }));
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * Line chart for one time series: `--color-dataviz-primary` line over a 24%→0% vertical gradient area,
 * `--color-dataviz-grid` gridlines (about one per 32px of height) with y labels, month (or week) ticks, and the series labeled
 * directly at its end (name + last value) instead of a legend.
 * Fills its container's width; set `height` in px. Axes and the end value use Data XS (Roboto Mono); the series name uses Label XS.
 * `valueAxis="right"` moves the values to the right and marks the last value with a tag and a dashed line instead.
 */
export function LineChart({ points, label, formatValue = fourDecimals, height = 240, valueAxis = 'left' }: LineChartProps) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const right = valueAxis === 'right';
  const PAD = right ? PAD_RIGHT_AXIS : PAD_LEFT_AXIS;
  const gradientId = `lc${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (points.length < 2) return <div ref={ref} className={styles.root} style={{ height }} />;

  const values = points.map((p) => p.value);
  // One gridline per ~32px of plot height (2–4 intervals), so labels never crowd in short charts.
  const ticks = niceTicks(Math.min(...values), Math.max(...values), Math.min(4, Math.max(2, Math.floor((height - PAD.top - PAD.bottom) / 32))));
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const plotW = Math.max(width - PAD.left - PAD.right, 0);
  const plotH = height - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / (points.length - 1)) * plotW;
  const y = (v: number) => PAD.top + ((hi - v) / (hi - lo || 1)) * plotH;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1).toFixed(1)},${PAD.top + plotH}L${PAD.left},${PAD.top + plotH}Z`;
  const first = points[0];
  const last = points[points.length - 1];
  const endY = Math.min(Math.max(y(last.value), PAD.top + 10), PAD.top + plotH - 14);
  const summary = `${label}, ${dayFormat.format(utc(first.date))} to ${dayFormat.format(utc(last.date))}: from ${formatValue(first.value)} to ${formatValue(last.value)}, low ${formatValue(Math.min(...values))}, high ${formatValue(Math.max(...values))}.`;

  return (
    <div ref={ref} className={styles.root} style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={summary} className={styles.svg}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className={styles.stop} stopOpacity={0.24} />
              <stop offset="100%" className={styles.stop} stopOpacity={0} />
            </linearGradient>
          </defs>
          <g aria-hidden="true">
            {ticks.map((t) => (
              <g key={t}>
                <line className={styles.grid} x1={PAD.left} x2={PAD.left + plotW} y1={y(t)} y2={y(t)} strokeWidth={1} />
                {/* On the right axis, a label the last-value tag would cover is left out. */}
                {!(right && Math.abs(y(t) - y(last.value)) < TAG_HEIGHT) && (
                  <text
                    className={styles.axis}
                    x={right ? PAD.left + plotW + 8 : PAD.left - 8}
                    y={y(t)}
                    textAnchor={right ? 'start' : 'end'}
                    dominantBaseline="middle"
                  >
                    {formatValue(t)}
                  </text>
                )}
              </g>
            ))}
            {xTicks(points).map((t) => (
              <text key={t.index} className={styles.axis} x={x(t.index)} y={height - 4} textAnchor="middle">
                {t.label}
              </text>
            ))}
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} className={styles.line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {right && (
              <line className={styles.lastLine} x1={PAD.left} x2={PAD.left + plotW} y1={y(last.value)} y2={y(last.value)} strokeWidth={1} strokeDasharray="3 3" />
            )}
            <circle className={styles.dot} cx={x(points.length - 1)} cy={y(last.value)} r={3} />
            {right ? (
              <g>
                <rect className={styles.tag} x={PAD.left + plotW + 4} y={y(last.value) - TAG_HEIGHT / 2} width={PAD.right - 4} height={TAG_HEIGHT} rx={2} />
                <text className={styles.tagText} x={PAD.left + plotW + 8} y={y(last.value)} dominantBaseline="middle">
                  {formatValue(last.value)}
                </text>
              </g>
            ) : (
              <>
                <text className={styles.endName} x={PAD.left + plotW + 8} y={endY - 6}>{label}</text>
                <text className={styles.endValue} x={PAD.left + plotW + 8} y={endY + 8}>{formatValue(last.value)}</text>
              </>
            )}
          </g>
        </svg>
      )}
    </div>
  );
}
