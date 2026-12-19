import { useCallback, useMemo, useSyncExternalStore } from "react";
import { addConversion, parseHistory } from "@/lib/history";
import type { Conversion } from "@/lib/types";

const STORAGE_KEY = "currency-converter:history";
const CHANGE_EVENT = "currency-converter:history-change";

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function write(history: Conversion[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function useHistory() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const history = useMemo(() => parseHistory(raw), [raw]);
  const add = useCallback(
    (conversion: Conversion) =>
      write(addConversion(parseHistory(read()), conversion)),
    [],
  );
  const clear = useCallback(() => write([]), []);

  return { history, add, clear };
}
