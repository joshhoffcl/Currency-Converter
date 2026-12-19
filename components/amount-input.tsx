type AmountInputProps = {
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function AmountInput({ value, error, onChange }: AmountInputProps) {
  return (
    <div>
      <label
        htmlFor="amount"
        className="mb-2 block text-sm font-medium text-muted"
      >
        Amount
      </label>
      <input
        id="amount"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={24}
        placeholder="0.00"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={error ? "amount-error" : undefined}
        className="field h-16 px-4 text-2xl font-semibold tabular-nums"
      />
      {error && (
        <p id="amount-error" role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
