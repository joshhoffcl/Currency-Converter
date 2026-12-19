import { ChevronDown } from "lucide-react";
import type { Currency } from "@/lib/types";
import { CurrencyFlag } from "./currency-flag";

type CurrencySelectProps = {
  id: string;
  label: string;
  value: string;
  currencies: Currency[];
  onChange: (code: string) => void;
};

export function CurrencySelect({
  id,
  label,
  value,
  currencies,
  onChange,
}: CurrencySelectProps) {
  const isListed = currencies.some(({ code }) => code === value);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-muted">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
          <CurrencyFlag code={value} />
        </span>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field h-14 cursor-pointer appearance-none truncate pr-11 pl-13 font-medium"
        >
          {!isListed && <option value={value}>{value}</option>}
          {currencies.map(({ code, name }) => (
            <option key={code} value={code}>
              {code} – {name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
        />
      </div>
    </div>
  );
}
