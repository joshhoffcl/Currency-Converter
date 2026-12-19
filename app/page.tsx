import { CurrencyConverter } from "@/components/currency-converter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-5 sm:py-8">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Currency Converter
        </h1>
        <ThemeToggle />
      </header>
      <main className="flex-1 pb-12">
        <CurrencyConverter />
      </main>
    </div>
  );
}
