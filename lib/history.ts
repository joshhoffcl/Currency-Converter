import type { Conversion } from "./types";

export const HISTORY_LIMIT = 8;

export function conversionKey({ amount, from, to }: Conversion): string {
  return `${amount}-${from}-${to}`;
}

export function addConversion(
  history: Conversion[],
  conversion: Conversion,
): Conversion[] {
  const key = conversionKey(conversion);
  return [
    conversion,
    ...history.filter((item) => conversionKey(item) !== key),
  ].slice(0, HISTORY_LIMIT);
}

function isConversion(value: unknown): value is Conversion {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    Number.isFinite(item.amount) &&
    Number.isFinite(item.rate) &&
    typeof item.from === "string" &&
    /^[A-Z]{3}$/.test(item.from) &&
    typeof item.to === "string" &&
    /^[A-Z]{3}$/.test(item.to) &&
    typeof item.date === "string" &&
    !Number.isNaN(Date.parse(`${item.date}T00:00:00Z`))
  );
}

export function parseHistory(raw: string | null): Conversion[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data)
      ? data.filter(isConversion).slice(0, HISTORY_LIMIT)
      : [];
  } catch {
    return [];
  }
}
