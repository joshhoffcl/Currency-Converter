const LOCALE = "en-US";

function getStandardDigits(currency: string): number {
  return (
    new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

export function formatEnteredAmount(value: number, currency: string): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: getStandardDigits(currency),
    maximumFractionDigits: 6,
  }).format(value);
}

export function formatMoney(value: number, currency: string): string {
  const standardDigits = getStandardDigits(currency);
  const precision =
    value > 0 && value < 1 ? Math.ceil(-Math.log10(value)) + 1 : 0;
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: standardDigits,
    maximumFractionDigits: Math.min(Math.max(standardDigits, precision), 20),
  }).format(value);
}

export function formatRate(rate: number): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 12 }).format(rate);
}

export function formatTicks(values: number[]): string[] {
  const decimals = Math.max(
    ...values.map((value) => formatRate(value).split(".")[1]?.length ?? 0),
  );
  const formatter = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return values.map((value) => formatter.format(value));
}

export function formatChange(change: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }).format(change);
}

export function formatMonth(date: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
