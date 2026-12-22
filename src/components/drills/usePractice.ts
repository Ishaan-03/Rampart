"use client";
import { useCallback, useSyncExternalStore } from "react";
import { emptyPractice, importPractice, exportPractice, type Practice } from "@/lib/practice";
import { read, write } from "@/lib/storage";

const EVENT = "rampart:practice";
const EMPTY = emptyPractice();
let cached: Practice | undefined;

function load(): Practice {
  if (cached) return cached;
  const raw = read<object | null>("practice", null);
  try { cached = raw ? importPractice(JSON.stringify({ app: "rampart", ...raw })) : EMPTY; } catch { cached = EMPTY; }
  return cached;
}
function subscribe(onChange: () => void) {
  const changed = () => { cached = undefined; onChange(); };
  addEventListener("storage", changed);
  addEventListener(EVENT, onChange);
  return () => { removeEventListener("storage", changed); removeEventListener(EVENT, onChange); };
}

/** One shared copy of the practice data. It lives in this browser only. */
export function usePractice() {
  const practice = useSyncExternalStore(subscribe, load, () => EMPTY);
  const update = useCallback((change: (p: Practice) => Practice) => {
    cached = change(load());
    const saved = write("practice", cached);
    dispatchEvent(new Event(EVENT));
    return saved;
  }, []);
  return { practice, update };
}
export { exportPractice, importPractice };
