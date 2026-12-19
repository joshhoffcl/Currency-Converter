"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { useAsync } from "@/hooks/use-async";
import { useHistory } from "@/hooks/use-history";
import { parseAmount } from "@/lib/amount";
import { fetchCurrencies, fetchRate } from "@/lib/frankfurter";
import type { Conversion } from "@/lib/types";
import { AmountInput } from "./amount-input";
import { ConversionHistory } from "./conversion-history";
import { ConversionResult } from "./conversion-result";
import { CurrencySelect } from "./currency-select";
import { ErrorNotice } from "./error-notice";
import { RateChart } from "./rate-chart";

const HISTORY_DELAY_MS = 1000;

export function CurrencyConverter() {
  const [amountText, setAmountText] = useState("100");
  const [pair, setPair] = useState({ from: "USD", to: "PHP" });
  const [hasEdits, setHasEdits] = useState(false);
  const { from, to } = pair;

  const currencies = useAsync(fetchCurrencies);
  const loadRate = useCallback(
    (signal: AbortSignal) => fetchRate(from, to, signal),
    [from, to],
  );
  const { data: rate, error, retry } = useAsync(loadRate);
  const { history, add, clear } = useHistory();

  const parsed = parseAmount(amountText);
  const amount = parsed.status === "valid" ? parsed.value : null;

  useEffect(() => {
    if (!hasEdits || amount === null || !rate) return;
    const timer = setTimeout(() => {
      add({
        amount,
        from: rate.base,
        to: rate.quote,
        rate: rate.rate,
        date: rate.date,
      });
    }, HISTORY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hasEdits, amount, rate, add]);

  function changeAmount(value: string) {
    setAmountText(value);
    setHasEdits(true);
  }

  function changePair(next: typeof pair) {
    setPair(next);
    setHasEdits(true);
  }

  function swap() {
    changePair({ from: to, to: from });
  }

  function restore(conversion: Conversion) {
    setAmountText(conversion.amount.toFixed(6).replace(/\.?0+$/, ""));
    setPair({ from: conversion.from, to: conversion.to });
    setHasEdits(false);
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-12">
      <div className="grid min-w-0 gap-6">
        <div className="grid min-w-0 gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-8">
          <AmountInput
            value={amountText}
            error={parsed.status === "invalid" ? parsed.message : undefined}
            onChange={changeAmount}
          />
          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <CurrencySelect
              id="from-currency"
              label="From"
              value={from}
              currencies={currencies.data ?? []}
              onChange={(code) =>
                code === to ? swap() : changePair({ from: code, to })
              }
            />
            <button
              type="button"
              onClick={swap}
              aria-label={`Swap currencies, convert ${to} to ${from}`}
              className="button size-12 justify-center justify-self-center px-0 text-accent sm:mb-1"
            >
              <ArrowLeftRight
                aria-hidden
                className="size-5 rotate-90 sm:rotate-0"
              />
            </button>
            <CurrencySelect
              id="to-currency"
              label="To"
              value={to}
              currencies={currencies.data ?? []}
              onChange={(code) =>
                code === from ? swap() : changePair({ from, to: code })
              }
            />
          </div>
          {currencies.error && (
            <ErrorNotice
              message={`Other currencies are unavailable. ${currencies.error}`}
              onRetry={currencies.retry}
            />
          )}
          <ConversionResult
            amount={amount}
            rate={rate}
            error={error}
            onRetry={retry}
          />
          <p className="max-w-prose text-sm text-muted">
            These are reference rates, not real-time trading quotes. Banks and
            payment providers may charge a different rate.
          </p>
        </div>
        <RateChart from={from} to={to} />
      </div>
      <ConversionHistory history={history} onSelect={restore} onClear={clear} />
    </div>
  );
}
