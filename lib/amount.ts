export const MAX_AMOUNT = 999_999_999_999;

export type ParsedAmount =
  | { status: "empty" }
  | { status: "invalid"; message: string }
  | { status: "valid"; value: number };

const NUMBER_PATTERN = /^(\d+|\d{1,3}(,\d{3})+)?(\.\d*)?$/;

export function parseAmount(input: string): ParsedAmount {
  const text = input.trim();
  if (text === "") return { status: "empty" };
  if (/^-[\d.,]+$/.test(text)) {
    return { status: "invalid", message: "Enter an amount greater than zero." };
  }
  if (!NUMBER_PATTERN.test(text) || !/\d/.test(text)) {
    return { status: "invalid", message: "Enter numbers only, such as 1,250.50." };
  }
  if (/\.\d{7,}$/.test(text)) {
    return { status: "invalid", message: "Use up to 6 decimal places." };
  }
  const value = Number(text.replaceAll(",", ""));
  if (value === 0) {
    return { status: "invalid", message: "Enter an amount greater than zero." };
  }
  if (value > MAX_AMOUNT) {
    return { status: "invalid", message: "Enter an amount below 1 trillion." };
  }
  return { status: "valid", value };
}
