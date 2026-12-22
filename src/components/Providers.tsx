"use client";
import { ThemeProvider } from "next-themes";

/** next-themes sets data-theme before first paint. "System" maps to light or dark; Night is always a choice. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" themes={["light", "dark", "night"]} defaultTheme="system" enableSystem enableColorScheme={false}>
      {children}
    </ThemeProvider>
  );
}
