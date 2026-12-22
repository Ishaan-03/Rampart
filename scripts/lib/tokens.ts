import { readFileSync } from "node:fs";

export const THEMES = ["light", "dark", "night"] as const;
export type Theme = (typeof THEMES)[number];
export type Tokens = Record<string, string>;

export function readTokens(file = "src/styles/tokens.css"): Record<Theme, Tokens> {
  const css = readFileSync(file, "utf8");
  const out = {} as Record<Theme, Tokens>;
  for (const theme of THEMES) {
    const block = new RegExp(`\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1];
    if (!block) throw new Error(`No ${theme} theme in ${file}`);
    out[theme] = Object.fromEntries(
      [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1] as string, m[2] as string]),
    );
  }
  return out;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
