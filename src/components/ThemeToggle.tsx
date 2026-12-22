"use client";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const OPTIONS = [["system", "System"], ["light", "Light"], ["dark", "Dark"], ["night", "Night"]] as const;
const noop = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // The stored choice is unknown while the static HTML is built.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return (
    <label className="tap gap-2 text-sm text-muted">
      <span>Theme</span>
      <select
        className="min-h-11 rounded-md border border-line bg-surface px-2 text-text disabled:opacity-100"
        // A choice made before the script is ready would be lost, so the menu opens only when it works.
        disabled={!mounted}
        value={mounted ? theme : "system"}
        onChange={(e) => setTheme(e.target.value)}
      >
        {OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}
