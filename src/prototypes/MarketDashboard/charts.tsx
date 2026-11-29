import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Point } from './data';
import styles from './MarketDashboard.module.css';

// Local to this prototype (not in the design system yet). Plain SVG so strokes use
// tokens: one accent series (--color-chart-accent), neutral context, minimal axes.

const VIEW_W = 1000;
const VIEW_H = 300;

function scale(values: number[], height: number, padding = 0.08) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const lo = min - span * padding;
  const hi = max + span * padding;
  const yFraction = (v: number) => (hi - v) / (hi - lo);
  return { min, max, yFraction, y: (v: number) => yFraction(v) * height };
}

function linePath(values: number[], width: number, y: (v: number) => number) {
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
}

const last = <T,>(items: T[]): T => items[items.length - 1];

type LineChartProps = {
  points: Point[];
  /** Series name, drawn as a direct label at the end of the line (no legend). */
  seriesLabel: string;
  /** Accessible name, e.g. "EUR/USD, last 90 days". */
  label: string;
  formatValue: (n: number) => string;
  formatDate: (iso: string) => string;
};

/**
 * One-series line chart: low/high gridlines only, start/end dates, the series labelled
 * at its last point. Hover or arrow keys show the value for a day.
 */
export function LineChart({ points, seriesLabel, label, formatValue, formatDate }: LineChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const values = points.map((p) => p.value);
  const { min, max, y, yFraction } = scale(values, VIEW_H);
  const xPct = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * 100 : 0);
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

  return (
    <figure className={styles.chart}>
      <div className={styles.yAxis} aria-hidden="true">
        {[max, min].map((v) => (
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
        {[max, min].map((v) => (
          <div key={v} className={styles.gridline} style={{ top: `${yFraction(v) * 100}%` }} />
        ))}
        <svg className={styles.svg} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={linePath(values, VIEW_W, y)} className={styles.line} vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={styles.endDot} style={{ top: `${yFraction(lastPoint.value) * 100}%` }} />
        {active !== null && (
          <>
            <div className={styles.crosshair} style={{ left: `${xPct(active)}%` }} />
            <div
              className={styles.marker}
              style={{ left: `${xPct(active)}%`, top: `${yFraction(points[active].value) * 100}%` }}
            />
            <div className={styles.tooltip} style={{ left: `${xPct(active)}%` }} aria-live="polite">
              <span className={styles.secondary}>{formatDate(points[active].date)}</span>{' '}
              {formatValue(points[active].value)}
            </div>
          </>
        )}
      </div>

      {/* Direct label at the end of the line, instead of a legend. */}
      <div className={styles.endLabels} aria-hidden="true">
        <span className={styles.endLabel} style={{ top: `${yFraction(lastPoint.value) * 100}%` }}>
          <span className={styles.secondary}>{seriesLabel}</span>
          <strong>{formatValue(lastPoint.value)}</strong>
        </span>
      </div>

      <div className={styles.xAxis} aria-hidden="true">
        <span>{formatDate(points[0].date)}</span>
        <span>{formatDate(lastPoint.date)}</span>
      </div>
    </figure>
  );
}

type SparklineProps = {
  values: number[];
  /** Accessible name, e.g. "EUR/USD 30-day trend". */
  label: string;
};

/** Small neutral trend line without axes. Direction is shown by the Delta next to it, not by line color. */
export function Sparkline({ values, label }: SparklineProps) {
  const { y } = scale(values, 30, 0.1);
  return (
    <svg className={styles.sparkline} viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={label}>
      <path d={linePath(values, 100, y)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
