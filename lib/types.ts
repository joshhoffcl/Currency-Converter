export type Currency = {
  code: string;
  name: string;
};

export type ExchangeRate = {
  base: string;
  quote: string;
  rate: number;
  date: string;
};

export type RatePoint = Pick<ExchangeRate, "date" | "rate">;

export type Conversion = {
  amount: number;
  from: string;
  to: string;
  rate: number;
  date: string;
};
