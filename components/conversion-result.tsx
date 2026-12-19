import {
  formatDate,
  formatEnteredAmount,
  formatMoney,
  formatRate,
} from "@/lib/format";
import type { ExchangeRate } from "@/lib/types";
import { ErrorNotice } from "./error-notice";

type ConversionResultProps = {
  amount: number | null;
  rate?: ExchangeRate;
  error?: string;
  onRetry: () => void;
};

export function ConversionResult({
  amount,
  rate,
  error,
  onRetry,
}: ConversionResultProps) {
  return (
    <section
      aria-label="Conversion result"
      aria-busy={!rate && !error}
      className="flex min-h-44 flex-col justify-center rounded-xl bg-accent-soft p-5 sm:p-6"
    >
      {error ? (
        <ErrorNotice message={error} onRetry={onRetry} />
      ) : (
        <>
          <output htmlFor="amount from-currency to-currency" className="block">
            {!rate ? (
              <>
                <span className="sr-only">Loading exchange rate</span>
                <span aria-hidden className="skeleton h-5 w-32" />
                <span
                  aria-hidden
                  className="skeleton mt-2 h-10 w-64 max-w-full"
                />
              </>
            ) : amount === null ? (
              <span className="text-lg text-muted">
                Enter an amount to see it in {rate.quote}.
              </span>
            ) : (
              <>
                <span className="block text-sm wrap-anywhere text-muted tabular-nums">
                  {formatEnteredAmount(amount, rate.base)} {rate.base} equals
                </span>
                <span className="mt-1 block text-3xl leading-tight font-semibold wrap-anywhere tabular-nums sm:text-4xl">
                  {formatMoney(amount * rate.rate, rate.quote)}{" "}
                  <span className="text-muted">{rate.quote}</span>
                </span>
              </>
            )}
          </output>
          {rate ? (
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
              <span className="font-medium">
                1 {rate.base} = {formatRate(rate.rate)} {rate.quote}
              </span>
              <span className="text-muted">
                Rate published{" "}
                <time dateTime={rate.date}>{formatDate(rate.date)}</time>
              </span>
            </p>
          ) : (
            <span aria-hidden className="skeleton mt-4 h-5 w-72 max-w-full" />
          )}
        </>
      )}
    </section>
  );
}
