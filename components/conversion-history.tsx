import { ArrowRight, History, Trash2 } from "lucide-react";
import { formatDate, formatEnteredAmount, formatMoney } from "@/lib/format";
import { conversionKey } from "@/lib/history";
import type { Conversion } from "@/lib/types";
import { CurrencyFlag } from "./currency-flag";

type ConversionHistoryProps = {
  history: Conversion[];
  onSelect: (conversion: Conversion) => void;
  onClear: () => void;
};

export function ConversionHistory({
  history,
  onSelect,
  onClear,
}: ConversionHistoryProps) {
  return (
    <section aria-labelledby="history-heading" className="min-w-0">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 id="history-heading" className="text-lg font-semibold">
          Recent conversions
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear recent conversions"
            className="button"
          >
            <Trash2 aria-hidden className="size-4" />
            Clear
          </button>
        )}
      </div>
      {history.length === 0 ? (
        <p className="mt-3 flex items-start gap-3 border-t border-line pt-4 text-sm text-muted">
          <History aria-hidden className="mt-0.5 size-4 shrink-0" />
          Conversions you make are saved here, on this device only. Select one to
          run it again.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {history.map((item) => (
            <li key={conversionKey(item)}>
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="-mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 py-3 text-left tabular-nums transition-colors hover:bg-accent-soft"
              >
                <span className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                  <CurrencyFlag code={item.from} />
                  <span className="wrap-anywhere">
                    {formatEnteredAmount(item.amount, item.from)} {item.from}
                  </span>
                  <ArrowRight aria-hidden className="size-3.5 shrink-0" />
                  <span className="sr-only">to</span>
                  <CurrencyFlag code={item.to} />
                </span>
                <span className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-semibold wrap-anywhere">
                    {formatMoney(item.amount * item.rate, item.to)} {item.to}
                  </span>
                  <span className="text-xs text-muted">
                    Rate from {formatDate(item.date)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
