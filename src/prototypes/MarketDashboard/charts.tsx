import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from './data';
import styles from './MarketDashboard.module.css';

// Local to this prototype (not in the design system yet). Plain SVG so strokes
// and fills use CSS tokens and follow the brand toolbar.

const VIEW_W = 1000;
const VIEW_H = 300;

function scale(values: number[], height: number, padding = 0.05) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const lo = min - span * padding;
  const hi = max + span * padding;
  return { min, max, y: (v: number) => height - ((v - lo) / (hi - lo)) * height, yFraction: (v: number) => (hi - v) / (hi - lo) };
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

/** Line chart with min/mid/max gridlines, start/middle/end dates and a hover or arrow-key readout. */
export function LineChart({ points, label, formatValue, formatDate }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const values = points.map((p) => p.value);
  const { min, max, y, yFraction } = scale(values, VIEW_H);
  const mid = (min + max) / 2;
  const path = linePath(values, VIEW_W, y);
  const area = `${path} L${VIEW_W},${VIEW_H} L0,${VIEW_H} Z`;
  const shown = active ?? points.length - 1;
  const xPct = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * 100 : 0);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    setActive(Math.round(fraction * (points.length - 1)));
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const delta = event.key === 'ArrowLeft' ? -1 : 1;
    setActive(Math.min(Math.max(shown + delta, 0), points.length - 1));
  }

  const middle = Math.floor((points.length - 1) / 2);

  return (
    <figure className={styles.chart}>
      <p className={styles.readout} aria-live="polite">
        <span className={styles.subtle}>{formatDate(points[shown].date)}</span>{' '}
        <strong className={styles.number}>{formatValue(points[shown].value)}</strong>
      </p>
      <div className={styles.chartGrid}>
        <div className={styles.yAxis} aria-hidden="true">
          {[max, mid, min].map((v) => (
            <span key={v} className={styles.yLabel} style={{ top: `${yFraction(v) * 100}%` }}>{formatValue(v)}</span>
          ))}
        </div>
        <div
          className={styles.plot}
          role="img"
          aria-label={`${label}. From ${formatValue(values[0])} on ${formatDate(points[0].date)} to ${formatValue(last(values))} on ${formatDate(last(points).date)}. Low ${formatValue(min)}, high ${formatValue(max)}. Use arrow keys to read values.`}
          tabIndex={0}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          {[max, mid, min].map((v) => (
            <div key={v} className={styles.gridline} style={{ top: `${yFraction(v) * 100}%` }} />
          ))}
          <svg className={styles.svg} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={area} className={styles.area} />
            <path d={path} className={styles.line} vectorEffect="non-scaling-stroke" />
          </svg>
          {active !== null && (
            <>
              <div className={styles.crosshair} style={{ left: `${xPct(active)}%` }} />
              <div
                className={styles.marker}
                style={{ left: `${xPct(active)}%`, top: `${yFraction(points[active].value) * 100}%` }}
              />
            </>
          )}
        </div>
        <div className={styles.xAxis} aria-hidden="true">
          <span>{formatDate(points[0].date)}</span>
          <span>{formatDate(points[middle].date)}</span>
          <span>{formatDate(last(points).date)}</span>
        </div>
      </div>
    </figure>
  );
}

type SparklineProps = {
  values: number[];
  /** Colors the line: up = positive, down = negative. */
  trend: number;
  /** Accessible name, e.g. "EUR/USD 30-day trend, up 0.40%". */
  label: string;
};

/** Small trend line without axes. */
export function Sparkline({ values, trend, label }: SparklineProps) {
  const { y } = scale(values, 30, 0.1);
  const tone = trend > 0 ? styles.sparkUp : trend < 0 ? styles.sparkDown : styles.sparkFlat;
  return (
    <svg className={[styles.sparkline, tone].join(' ')} viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={label}>
      <path d={linePath(values, 100, y)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function last<T>(items: T[]): T {
  return items[items.length - 1];
}
