import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { parseAmount } from "./amount.ts";
import {
  formatDate,
  formatEnteredAmount,
  formatMoney,
  formatRate,
  formatTicks,
} from "./format.ts";
import {
  buildChart,
  findNearestIndex,
  getRangeStart,
  getTicks,
} from "./chart.ts";
import { fetchCurrencies, fetchRate, fetchRateHistory } from "./frankfurter.ts";
import { addConversion, HISTORY_LIMIT, parseHistory } from "./history.ts";

const signal = new AbortController().signal;
const usdPhp = { date: "2026-12-18", base: "USD", quote: "PHP", rate: 64.139 };
const saved = {
  amount: 1,
  from: "USD",
  to: "PHP",
  rate: 64,
  date: "2026-12-18",
};

function mockFetch(body: unknown, status = 200) {
  mock.restoreAll();
  return mock.method(globalThis, "fetch", async () =>
    typeof body === "string"
      ? new Response(body, { status })
      : Response.json(body, { status }),
  );
}

afterEach(() => mock.restoreAll());

test("parses valid amounts", () => {
  for (const [input, value] of [
    ["100", 100],
    [" 1,250.50 ", 1250.5],
    [".5", 0.5],
    ["5.", 5],
    ["0.000001", 0.000001],
  ] as const) {
    assert.deepEqual(parseAmount(input), { status: "valid", value });
  }
});

test("rejects empty, malformed and out-of-range amounts", () => {
  assert.equal(parseAmount("  ").status, "empty");
  for (const input of [
    "abc",
    "1e5",
    "-5",
    "0",
    ".",
    "1,2",
    "1.2.3",
    "0.0000001",
    "1000000000000",
  ]) {
    assert.equal(parseAmount(input).status, "invalid", input);
  }
});

test("formats money by currency and keeps small values visible", () => {
  assert.equal(formatMoney(100 * 64.139, "PHP"), "6,413.90");
  assert.equal(formatMoney(1234.5, "JPY"), "1,235");
  assert.equal(formatMoney(0.8512, "EUR"), "0.85");
  assert.equal(formatMoney(0.0000613, "USD"), "0.000061");
  assert.equal(formatRate(0.015591), "0.015591");
  assert.equal(formatDate("2026-12-18"), "Dec 18, 2026");
});

test("shows entered amounts without rounding", () => {
  assert.equal(formatEnteredAmount(250.5, "XOF"), "250.5");
  assert.equal(formatEnteredAmount(1.234567, "USD"), "1.234567");
  assert.equal(formatEnteredAmount(1000, "USD"), "1,000.00");
});

test("fetches a rate from the documented endpoint", async () => {
  const fetchMock = mockFetch(usdPhp);
  assert.deepEqual(await fetchRate("USD", "PHP", signal), {
    base: "USD",
    quote: "PHP",
    rate: 64.139,
    date: "2026-12-18",
  });
  const [url] = fetchMock.mock.calls[0].arguments as unknown[];
  assert.equal(url, "https://api.frankfurter.dev/v2/rate/usd/php");
});

test("reports failed requests and invalid pairs", async () => {
  mockFetch({ status: 422, message: "invalid currency: ZZZ" }, 422);
  await assert.rejects(fetchRate("USD", "ZZZ", signal), /No rate is available/);
  mockFetch({}, 429);
  await assert.rejects(fetchRate("USD", "PHP", signal), /Too many requests/);
  mockFetch({}, 503);
  await assert.rejects(fetchRate("USD", "PHP", signal), /unavailable/);
  mock.restoreAll();
  mock.method(globalThis, "fetch", async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(fetchRate("USD", "PHP", signal), /Could not reach/);
});

test("rejects malformed rate responses", async () => {
  for (const body of [
    "<html>",
    null,
    { ...usdPhp, rate: "64" },
    { ...usdPhp, rate: 0 },
    { ...usdPhp, quote: "EUR" },
    { ...usdPhp, date: undefined },
  ]) {
    mockFetch(body);
    await assert.rejects(fetchRate("USD", "PHP", signal), /response/);
  }
});

test("fetches sorted rate history and rejects malformed points", async () => {
  const fetchMock = mockFetch([
    usdPhp,
    { ...usdPhp, date: "2026-12-01", rate: 63 },
  ]);
  const points = await fetchRateHistory(
    "USD",
    "PHP",
    "2021-12-19",
    true,
    signal,
  );
  assert.deepEqual(
    points.map(({ date }) => date),
    ["2026-12-01", "2026-12-18"],
  );
  const [url] = fetchMock.mock.calls[0].arguments as unknown[];
  assert.equal(
    url,
    "https://api.frankfurter.dev/v2/rates?base=USD&quotes=PHP&from=2021-12-19&group=month",
  );
  mockFetch([{ ...usdPhp, rate: null }]);
  await assert.rejects(
    fetchRateHistory("USD", "PHP", "2026-12-01", false, signal),
    /unexpected response/,
  );
});

test("clamps range starts to the end of shorter months", () => {
  assert.equal(
    getRangeStart(1, new Date("2026-03-31T12:00:00Z")),
    "2026-02-28",
  );
  assert.equal(
    getRangeStart(12, new Date("2026-12-19T12:00:00Z")),
    "2025-12-19",
  );
});

test("builds chart ticks and positions", () => {
  assert.deepEqual(formatTicks([63.8, 64, 64.2]), ["63.8", "64.0", "64.2"]);
  assert.deepEqual(getTicks(58.7, 64.2), [58, 60, 62, 64, 66]);
  const pegged = getTicks(3.6725, 3.6725);
  assert.ok(pegged[0] < 3.6725 && pegged[pegged.length - 1] > 3.6725);
  const chart = buildChart([
    { date: "2026-12-01", rate: 50 },
    { date: "2026-12-02", rate: 60 },
    { date: "2026-12-05", rate: 55 },
  ]);
  assert.deepEqual(
    chart.positions.map(({ x }) => x),
    [0, 25, 100],
  );
  assert.equal(chart.high, 60);
  assert.ok(Math.abs(chart.change - 0.1) < 1e-9);
  assert.equal(findNearestIndex(chart.positions, 30), 1);
});

test("lists fiat currencies only", async () => {
  mockFetch([
    { iso_code: "BTC", name: "Bitcoin", type: "crypto" },
    { iso_code: "USD", name: "United States Dollar", type: "currency" },
    null,
  ]);
  assert.deepEqual(await fetchCurrencies(signal), [
    { code: "USD", name: "United States Dollar" },
  ]);
});

test("history removes duplicates, keeps newest first and is capped", () => {
  let history = [saved];
  for (let amount = 2; amount <= 12; amount++) {
    history = addConversion(history, { ...saved, amount });
  }
  assert.equal(history.length, HISTORY_LIMIT);
  history = addConversion(history, { ...saved, amount: 10 });
  assert.equal(history[0].amount, 10);
  assert.equal(history.filter(({ amount }) => amount === 10).length, 1);
});

test("history ignores corrupt storage", () => {
  assert.deepEqual(parseHistory(null), []);
  assert.deepEqual(parseHistory("{oops"), []);
  assert.deepEqual(parseHistory('{"a":1}'), []);
  const mixed = [
    saved,
    { ...saved, from: "??" },
    { ...saved, date: "x" },
    null,
  ];
  assert.deepEqual(parseHistory(JSON.stringify(mixed)), [saved]);
});
