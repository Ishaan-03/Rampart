import { describe, expect, it } from "vitest";
import { contrast, readTokens, THEMES } from "../../scripts/lib/tokens";

const TEXT = ["text", "muted", "accent", "link", "confirmed", "reported", "failed", "inferred"];
const BACKGROUNDS = ["bg", "surface", "surface-2"];
const tokens = readTokens();

describe.each(THEMES)("%s theme", (theme) => {
  it.each(TEXT.flatMap((t) => BACKGROUNDS.map((b) => [t, b] as const)))("%s on %s meets WCAG AA", (t, b) => {
    const fg = tokens[theme][t];
    const bg = tokens[theme][b];
    expect(fg && bg).toBeTruthy();
    expect(contrast(fg as string, bg as string)).toBeGreaterThanOrEqual(4.5);
  });
});
