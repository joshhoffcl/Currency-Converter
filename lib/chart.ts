import type { RatePoint } from "./types";

export const RANGES = [
  { id: "1M", months: 1, label: "past month", monthly: false },
  { id: "6M", months: 6, label: "past 6 months", monthly: false },
  { id: "1Y", months: 12, label: "past year", monthly: false },
  { id: "5Y", months: 60, label: "past 5 years", monthly: true },
] as const;

export type Range = (typeof RANGES)[number];

const MIN_RELATIVE_SPAN = 0.01;
const TICK_COUNT = 4;

export function getRangeStart(months: number, now: Date): string {
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months, 1),
  );
  const daysInMonth = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
  ).getUTCDate();
  start.setUTCDate(Math.min(now.getUTCDate(), daysInMonth));
  return start.toISOString().slice(0, 10);
}

export function getTicks(low: number, high: number): number[] {
  const padding = Math.max(0, (high * MIN_RELATIVE_SPAN - (high - low)) / 2);
  const min = low - padding;
  const max = high + padding;
  const roughStep = (max - min) / TICK_COUNT;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step =
    magnitude *
    ([1, 2, 5].find((factor) => factor * magnitude >= roughStep) ?? 10);
  const first = Math.floor(min / step);
  const last = Math.ceil(max / step);
  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
}

export function buildChart(points: RatePoint[]) {
  const rates = points.map(({ rate }) => rate);
  const low = Math.min(...rates);
  const high = Math.max(...rates);
  const ticks = getTicks(low, high);
  const bottom = ticks[0];
  const top = ticks[ticks.length - 1];
  const times = points.map(({ date }) => Date.parse(date));
  const start = times[0];
  const end = times[times.length - 1];
  const toY = (rate: number) => ((top - rate) / (top - bottom)) * 100;

  return {
    low,
    high,
    change: rates[rates.length - 1] / rates[0] - 1,
    middleDate: new Date((start + end) / 2).toISOString().slice(0, 10),
    ticks: ticks.map((value) => ({ value, y: toY(value) })),
    positions: points.map(({ rate }, index) => ({
      x: ((times[index] - start) / (end - start)) * 100,
      y: toY(rate),
    })),
  };
}

export function findNearestIndex(
  positions: { x: number }[],
  x: number,
): number {
  return positions.reduce(
    (nearest, position, index) =>
      Math.abs(position.x - x) < Math.abs(positions[nearest].x - x)
        ? index
        : nearest,
    0,
  );
}
