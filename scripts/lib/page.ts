import { parse } from "yaml";

export interface Section { title: string; body: string }
export interface Page { data: Record<string, unknown>; body: string; sections: Section[] }

const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;
export const withoutCode = (text: string) => text.replace(FENCE, "").replace(/`[^`\n]*`/g, "");

export function parsePage(text: string): Page {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error("no frontmatter");
  const body = m[2] ?? "";
  // Blank out fenced code first, so a "## comment" in a shell sample is not a heading.
  const masked = body.replace(FENCE, (code) => code.replace(/[^\n]/g, " "));
  const heads = [...masked.matchAll(/^## (.+)$/gm)];
  const sections = heads.map((h, i) => ({
    title: (h[1] ?? "").trim(),
    body: body.slice(h.index + h[0].length, heads[i + 1]?.index ?? body.length),
  }));
  return { data: (parse(m[1] ?? "") ?? {}) as Record<string, unknown>, body, sections };
}

/** Prose only: no code, no tags, no citation marks. */
export const prose = (text: string) =>
  withoutCode(text)
    .replace(/<\/?[A-Za-z][^>]*>/g, " ")
    .replace(/\[s\d+(?:,\s*s\d+)*\]/g, " ")
    .replace(/\]\([^)]*\)/g, " ");

export const countWords = (text: string) => prose(text).match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu)?.length ?? 0;

export const citations = (text: string) =>
  [...withoutCode(text).matchAll(/\[(s\d+(?:,\s*s\d+)*)\]/g)].flatMap((m) => (m[1] ?? "").split(/,\s*/));

export const links = (text: string) => [...text.matchAll(/https?:\/\/[^\s)"'<>\]]+/g)].map((m) => m[0]);

export const longQuotes = (text: string, limit = 15) =>
  [...prose(text).matchAll(/[“"]([^”"\n]+)[”"]/g)]
    .map((m) => m[1] ?? "")
    .filter((q) => q.trim().split(/\s+/).length >= limit);
