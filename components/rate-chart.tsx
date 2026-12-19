"use client";

import { useCallback, useState, type PointerEvent } from "react";
import { useAsync } from "@/hooks/use-async";
import {
  buildChart,
  findNearestIndex,
  getRangeStart,
  RANGES,
  type Range,
} from "@/lib/chart";
import {
  formatChange,
  formatDate,
  formatMonth,
  formatRate,
  formatTicks,
} from "@/lib/format";
import { fetchRateHistory } from "@/lib/frankfurter";
import type { RatePoint } from "@/lib/types";
import { ErrorNotice } from "./error-notice";

type RateChartProps = {
  from: string;
  to: string;
};

type RatePlotProps = RateChartProps & {
  points: RatePoint[];
  range: Range;
};

function RatePlot({ from, to, points, range }: RatePlotProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const chart = buildChart(points);
  const lastIndex = points.length - 1;
  const markerIndex = activeIndex ?? lastIndex;
  const marker = chart.positions[markerIndex];
  const formatPointDate = range.monthly ? formatMonth : formatDate;
  const tickLabels = formatTicks(chart.ticks.map(({ value }) => value));
  const widestLabel = tickLabels.reduce((a, b) =>
    b.length > a.length ? b : a,
  );

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - left) / width) * 100;
    setActiveIndex(findNearestIndex(chart.positions, x));
  }

  return (
    <>
      <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
        {[
          [`Change, ${range.label}`, formatChange(chart.change)],
          ["High", formatRate(chart.high)],
          ["Low", formatRate(chart.low)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="mt-0.5 text-base font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-12 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-xs text-muted tabular-nums">
        <div aria-hidden className="relative">
          <span className="invisible">{widestLabel}</span>
          {chart.ticks.map(({ value, y }, index) => (
            <span
              key={value}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${y}%` }}
            >
              {tickLabels[index]}
            </span>
          ))}
        </div>
        <div
          onPointerDown={trackPointer}
          onPointerMove={trackPointer}
          onPointerLeave={() => setActiveIndex(null)}
          className="relative h-56 touch-pan-y rounded-sm outline-offset-4 outline-accent has-focus-visible:outline-2 sm:h-64"
        >
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {chart.ticks.map(({ value, y }) => (
              <line
                key={value}
                x1="0"
                x2="100"
                y1={y}
                y2={y}
                vectorEffect="non-scaling-stroke"
                className="stroke-line"
              />
            ))}
            <polyline
              points={chart.positions.map(({ x, y }) => `${x},${y}`).join(" ")}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-accent"
            />
          </svg>
          {activeIndex !== null && (
            <span
              aria-hidden
              className="absolute inset-y-0 w-px bg-field-line"
              style={{ left: `${marker.x}%` }}
            />
          )}
          <span
            aria-hidden
            className="absolute size-2.5 -translate-1/2 rounded-full bg-accent ring-2 ring-surface"
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          />
          {activeIndex !== null && (
            <p
              aria-hidden
              className="pointer-events-none absolute bottom-full mb-1 rounded-lg border border-line bg-surface px-3 py-1.5 whitespace-nowrap"
              style={{
                left: `${marker.x}%`,
                transform: `translateX(-${marker.x}%)`,
              }}
            >
              <span className="text-sm font-semibold text-ink">
                {formatRate(points[activeIndex].rate)} {to}
              </span>{" "}
              {formatPointDate(points[activeIndex].date)}
            </p>
          )}
          <input
            type="range"
            min={0}
            max={lastIndex}
            value={markerIndex}
            onChange={(event) => setActiveIndex(Number(event.target.value))}
            onFocus={() => setActiveIndex(markerIndex)}
            onBlur={() => setActiveIndex(null)}
            aria-label={`Explore ${from} to ${to} rates by date`}
            aria-valuetext={`${formatPointDate(points[markerIndex].date)}, 1 ${from} = ${formatRate(points[markerIndex].rate)} ${to}`}
            className="pointer-events-none absolute inset-0 size-full opacity-0"
          />
        </div>
        <div
          aria-hidden
          className="col-start-2 mt-3 grid grid-cols-3 [&>:last-child]:text-right [&>:nth-child(2)]:text-center"
        >
          <span>{formatPointDate(points[0].date)}</span>
          <span>{formatPointDate(chart.middleDate)}</span>
          <span>{formatPointDate(points[lastIndex].date)}</span>
        </div>
      </div>
    </>
  );
}

export function RateChart({ from, to }: RateChartProps) {
  const [range, setRange] = useState<Range>(RANGES[2]);
  const loadHistory = useCallback(
    (signal: AbortSignal) =>
      fetchRateHistory(
        from,
        to,
        getRangeStart(range.months, new Date()),
        range.monthly,
        signal,
      ),
    [from, to, range],
  );
  const { data: points, error, retry } = useAsync(loadHistory);

  return (
    <section
      aria-labelledby="chart-heading"
      aria-busy={!points && !error}
      className="min-w-0 rounded-2xl border border-line bg-surface p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="chart-heading" className="text-lg font-semibold">
            {from} to {to} history
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {range.monthly ? "Monthly average" : "Daily"} reference rates
          </p>
        </div>
        <div role="group" aria-label="Chart period" className="flex gap-1.5">
          {RANGES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setRange(option)}
              aria-label={`${option.id}, ${option.label}`}
              aria-pressed={option === range}
              className="button min-w-12 justify-center px-2 aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-surface"
            >
              {option.id}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 flex min-h-[22.5rem] flex-col justify-center sm:min-h-[24.5rem]">
        {error ? (
          <ErrorNotice message={error} onRetry={retry} />
        ) : !points ? (
          <>
            <span className="sr-only">Loading rate history</span>
            <span aria-hidden className="skeleton h-64" />
          </>
        ) : points.length < 2 ? (
          <p className="text-muted">
            No rate history is available for this period. Choose a longer one.
          </p>
        ) : (
          <RatePlot
            key={`${from}-${to}-${range.id}`}
            from={from}
            to={to}
            points={points}
            range={range}
          />
        )}
      </div>
    </section>
  );
}
