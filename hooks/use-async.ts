import { useCallback, useEffect, useState } from "react";

type Loader<T> = (signal: AbortSignal) => Promise<T>;

type Settled<T> = {
  load: Loader<T>;
  attempt: number;
  data?: T;
  error?: string;
};

export function useAsync<T>(load: Loader<T>) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setSettled({ load, attempt, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled({
          load,
          attempt,
          error: error instanceof Error ? error.message : "Something went wrong.",
        });
      },
    );
    return () => controller.abort();
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const current =
    settled?.load === load && settled.attempt === attempt ? settled : null;

  return { data: current?.data, error: current?.error, retry };
}
