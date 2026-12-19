import type { Currency, ExchangeRate, RatePoint } from "./types";

const API_URL = "https://api.frankfurter.dev/v2";
const TIMEOUT_MS = 10_000;
const UNEXPECTED_RESPONSE =
  "The exchange rate service sent an unexpected response. Try again shortly.";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class FrankfurterError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function request(path: string, signal: AbortSignal): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new FrankfurterError(
      "Could not reach the exchange rate service. Check your connection and try again.",
    );
  }
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 429) {
    throw new FrankfurterError(
      "Too many requests right now. Wait a moment and try again.",
    );
  }
  if (!response.ok) {
    throw new FrankfurterError(
      "The exchange rate service is unavailable. Try again shortly.",
    );
  }
  try {
    return await response.json();
  } catch {
    throw new FrankfurterError(
      "The exchange rate service sent an unreadable response. Try again shortly.",
    );
  }
}

function assertPairAvailable(response: Response, base: string, quote: string) {
  if (response.status === 404 || response.status === 422) {
    throw new FrankfurterError(
      `No rate is available for ${base} to ${quote}. Choose a different currency.`,
    );
  }
}

function parseRate(data: unknown, base: string, quote: string): ExchangeRate {
  if (
    !isRecord(data) ||
    data.base !== base ||
    data.quote !== quote ||
    typeof data.rate !== "number" ||
    !Number.isFinite(data.rate) ||
    data.rate <= 0 ||
    typeof data.date !== "string" ||
    !DATE_PATTERN.test(data.date)
  ) {
    throw new FrankfurterError(UNEXPECTED_RESPONSE);
  }
  return { base, quote, rate: data.rate, date: data.date };
}

export async function fetchRate(
  base: string,
  quote: string,
  signal: AbortSignal,
): Promise<ExchangeRate> {
  const response = await request(
    `/rate/${encodeURIComponent(base.toLowerCase())}/${encodeURIComponent(quote.toLowerCase())}`,
    signal,
  );
  assertPairAvailable(response, base, quote);
  const data = await readJson(response);
  return parseRate(data, base, quote);
}

export async function fetchRateHistory(
  base: string,
  quote: string,
  from: string,
  monthly: boolean,
  signal: AbortSignal,
): Promise<RatePoint[]> {
  const params = new URLSearchParams({ base, quotes: quote, from });
  if (monthly) params.set("group", "month");
  const response = await request(`/rates?${params}`, signal);
  assertPairAvailable(response, base, quote);
  const data = await readJson(response);
  if (!Array.isArray(data)) throw new FrankfurterError(UNEXPECTED_RESPONSE);
  return data
    .map((item: unknown) => parseRate(item, base, quote))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function fetchCurrencies(
  signal: AbortSignal,
): Promise<Currency[]> {
  const data = await readJson(await request("/currencies", signal));
  const currencies = (Array.isArray(data) ? data : []).flatMap(
    (item: unknown) =>
      isRecord(item) &&
      item.type === "currency" &&
      typeof item.iso_code === "string" &&
      typeof item.name === "string"
        ? [{ code: item.iso_code, name: item.name }]
        : [],
  );
  if (currencies.length === 0) {
    throw new FrankfurterError("The currency list could not be loaded.");
  }
  return currencies;
}
