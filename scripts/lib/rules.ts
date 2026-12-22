import { caseStudy, digest, playbook, wireItem } from "../../src/lib/schemas";
import { citations, countWords, links, longQuotes, prose, withoutCode, type Page } from "./page";

export interface Issue { level: "error" | "warning"; rule: string; message: string }
export interface Refs {
  attack: Set<string>;
  retired: Map<string, string | undefined>;
  defend: Set<string>;
  concepts: Set<string>;
  domains: string[];
  cases: Set<string>;
  playbooks: Set<string>;
  detours: Set<string>;
}

/** Sections 13 and 14 (practice link, sources) are rendered by the page template from frontmatter. */
export const CASE_SECTIONS = [
  "The story in 60 seconds", "The estate before the breach", "The weak spots",
  "How the defences failed, layer by layer", "Detection and response timeline", "Root cause analysis",
  "The fixed design", "Detection engineering", "If you had been on that team", "Lessons as principles",
  "Consequences", "What we don't know",
];
const CASE_EVIDENCE = [1, 2, 3, 4, 5, 10].map((i) => CASE_SECTIONS[i]);
export const PLAYBOOK_SECTIONS = [
  "The task in plain words", "Task card", "Before you start", "The map", "Steps", "Branches",
  "Stop and escalate if", "Done means", "Deliverable", "Common mistakes", "Real breaches where this would have helped",
];
const WORDS = { case: [2500, 4500], playbook: [1200, 4500] } as const;

const BANNED_LINKS: [RegExp, string][] = [
  [/\.onion\b/i, "leak site"],
  [/(^|\.)(t\.me|telegram\.(me|org)|pastebin\.com|breachforums\.\w+)$/i, "leak site or forum"],
  [/(^|\.)(exploit-db\.com|packetstorm(security)?\.\w+|0day\.today|sploitus\.com)$/i, "exploit site"],
];
const BANNED_REPO = /^https?:\/\/(gist\.)?(github|gitlab)\.com\/[^?#]*(exploit|[-_/]poc\b|\bpoc[-_/]|proof-of-concept)/i;
const FILLER = ["in today's world", "it is important to note", "game-changer", "delve", "in conclusion", "needless to say"];

const host = (url: string) => { try { return new URL(url).hostname; } catch { return ""; } };
/** An entry is a domain (its subdomains count too) or `host/owner`, for sites such as github.com where anyone can publish. */
export const domainAllowed = (url: string, domains: string[]) =>
  domains.some((d) => {
    const [name, owner] = d.toLowerCase().split("/");
    if (owner) return host(url) === name && new URL(url).pathname.toLowerCase().split("/")[1] === owner;
    return host(url) === name || host(url).endsWith(`.${name}`);
  });

export function bannedPatterns(text: string): Issue[] {
  const out: Issue[] = [];
  for (const url of links(text)) {
    const hit = BANNED_LINKS.find(([re]) => re.test(host(url)))?.[1] ?? (BANNED_REPO.test(url) ? "exploit repo" : undefined);
    if (hit) out.push({ level: "error", rule: "banned-link", message: `${hit}: ${url}` });
  }
  for (const q of longQuotes(text))
    out.push({ level: "error", rule: "long-quote", message: `quote of 15 words or more: "${q.slice(0, 60)}..."` });
  return out;
}

export function styleLint(text: string): Issue[] {
  const warn = (message: string): Issue => ({ level: "warning", rule: "style", message });
  const plain = prose(text).replace(/^[|#].*$/gm, "");
  const out: Issue[] = [];
  for (const s of plain.split(/(?<=[.!?])\s+|\n{2,}/))
    if (s.trim().split(/\s+/).length > 30) out.push(warn(`sentence over 30 words: "${s.trim().slice(0, 60)}..."`));
  if (plain.includes("\u2014")) out.push(warn("em dash"));
  if (/\b(it|this|that)(['’]s| is) not (just |only )?[^.,;]+, (it|this|that)(['’]s| is)\b/i.test(plain))
    out.push(warn('"it\'s not X, it\'s Y" phrasing'));
  for (const f of FILLER) if (plain.toLowerCase().includes(f)) out.push(warn(`filler phrase: "${f}"`));
  return out;
}

function checkSources(text: string, sources: { id: string; url: string }[], refs: Refs): Issue[] {
  const out: Issue[] = [];
  const ids = new Set(sources.map((s) => s.id));
  if (ids.size !== sources.length) out.push({ level: "error", rule: "source-id", message: "two sources share an id" });
  const cited = new Set(citations(text));
  for (const id of cited)
    if (!ids.has(id)) out.push({ level: "error", rule: "citation-missing", message: `[${id}] is not in the source list` });
  for (const s of sources) {
    if (!domainAllowed(s.url, refs.domains))
      out.push({ level: "error", rule: "domain", message: `${host(s.url)} is not on the citation allowlist` });
    if (text && !cited.has(s.id)) out.push({ level: "warning", rule: "source-unused", message: `${s.id} is never cited` });
  }
  return out;
}

function checkTags(d: { attack?: string[]; defend?: string[]; concept: string[] }, refs: Refs): Issue[] {
  const out: Issue[] = [];
  for (const id of d.attack ?? []) {
    if (refs.attack.has(id)) continue;
    const to = refs.retired.get(id);
    const message = refs.retired.has(id) ? `${id} was retired by MITRE${to ? `, use ${to}` : ""}` : `${id} does not exist`;
    out.push({ level: "error", rule: "attack-id", message });
  }
  for (const id of d.defend ?? [])
    if (!refs.defend.has(id)) out.push({ level: "error", rule: "defend-id", message: `${id} does not exist` });
  for (const id of d.concept)
    if (!refs.concepts.has(id)) out.push({ level: "error", rule: "concept", message: `${id} is not in data/concepts.yaml` });
  return out;
}

function checkSections(page: Page, expected: string[]): Issue[] {
  const found = page.sections.map((s) => s.title.replace(/’/g, "'"));
  if (found.join("|") !== expected.join("|")) {
    const missing = expected.filter((t) => !found.includes(t));
    const message = missing.length ? `missing: ${missing.join("; ")}` : "sections are out of order or have extras";
    return [{ level: "error", rule: "sections", message }];
  }
  return page.sections
    .filter((s) => !/^\s*<Simple>/.test(s.body))
    .map((s) => ({ level: "error", rule: "simple-first", message: `"${s.title}" does not open with <Simple>` }));
}

/** Labels the page components can draw. A value outside this list would break the build of that page. */
export const LABELS = {
  Confidence: ["confirmed", "reported", "disputed", "inferred"],
  Outcome: ["held", "failed", "absent", "bypassed", "not-monitored"],
} as const;

const checkLabels = (page: Page): Issue[] =>
  [...withoutCode(page.body).matchAll(/<(Confidence|Outcome)\s+(?:level|value)="([^"]*)"/g)]
    .filter((m) => !(LABELS[m[1] as keyof typeof LABELS] as readonly string[]).includes(m[2] ?? ""))
    .map((m) => ({ level: "error", rule: "label", message: `<${m[1]}> has no "${m[2]}"` }));

function checkWords(page: Page, [min, max]: readonly [number, number]): Issue[] {
  const n = countWords(page.body);
  return n >= min && n <= max ? [] : [{ level: "error", rule: "word-count", message: `${n} words, expected ${min} to ${max}` }];
}

const schemaIssues = (error: { issues: { path: (string | number)[]; message: string }[] }): Issue[] =>
  error.issues.map((i) => ({ level: "error", rule: "schema", message: `${i.path.join(".")}: ${i.message}` }));

const missingLinks = (slugs: string[], known: Set<string>, what: string): Issue[] =>
  slugs.filter((s) => !known.has(s)).map((s) => ({ level: "error", rule: "cross-link", message: `${what} "${s}" does not exist` }));

export function checkCase(page: Page, refs: Refs): Issue[] {
  const parsed = caseStudy.safeParse(page.data);
  if (!parsed.success) return schemaIssues(parsed.error);
  const d = parsed.data;
  const uncited = page.sections
    .filter((s) => CASE_EVIDENCE.includes(s.title) && citations(s.body).length === 0)
    .map((s): Issue => ({ level: "error", rule: "evidence", message: `"${s.title}" cites no source` }));
  const ids = new Set(d.sources.map((s) => s.id));
  const layerRefs = d.layers.flatMap((l) => l.sources).filter((id) => !ids.has(id));
  const diagrams = [...withoutCode(page.body).matchAll(/<Diagram\b[^>]*\bname="([\w-]+)"/g)].map((m) => m[1]);
  return [
    ...checkSections(page, CASE_SECTIONS), ...uncited,
    ...layerRefs.map((id): Issue => ({ level: "error", rule: "citation-missing", message: `layer cites unknown ${id}` })),
    ...["before", "attack-path", "after"].filter((n) => !diagrams.includes(n))
      .map((n): Issue => ({ level: "error", rule: "diagram-missing", message: `no <Diagram name="${n}">` })),
    ...checkSources(page.body, d.sources, refs), ...checkTags(d, refs),
    ...missingLinks(d.playbooks, refs.playbooks, "playbook"),
    ...checkWords(page, WORDS.case), ...checkLabels(page), ...bannedPatterns(page.body), ...styleLint(page.body),
  ];
}

export function checkPlaybook(page: Page, refs: Refs): Issue[] {
  const parsed = playbook.safeParse(page.data);
  if (!parsed.success) return schemaIssues(parsed.error);
  const d = parsed.data;
  const risky = [...page.body.matchAll(/<Step\b([^>]*)>([\s\S]*?)<\/Step>/g)]
    .filter((m) => /\bchangesState\b/.test(m[1] ?? "") && !/<Rollback>/.test(m[2] ?? ""))
    .map((m): Issue => ({ level: "error", rule: "rollback", message: `state-changing step without <Rollback>:${m[1]}` }));
  return [
    ...checkSections(page, PLAYBOOK_SECTIONS), ...risky,
    ...checkSources(page.body, d.sources, refs), ...checkTags(d, refs),
    ...missingLinks(d.cases, refs.cases, "case study"), ...missingLinks(d.detours, refs.detours, "detour"),
    ...checkWords(page, WORDS.playbook), ...checkLabels(page), ...bannedPatterns(page.body), ...styleLint(page.body),
  ];
}

export function checkWire(page: Page, refs: Refs): Issue[] {
  const parsed = wireItem.safeParse(page.data);
  if (!parsed.success) return schemaIssues(parsed.error);
  const d = parsed.data;
  const err = (rule: string, message: string): Issue => ({ level: "error", rule, message });
  const text = [d.summary, d.whyItMatters, ...d.whatToDo, page.body].join("\n");
  const tiers = d.sources.map((s) => s.tier);
  const official = tiers.some((t) => t === "T1" || t === "primary-doc");
  const press = new Set(d.sources.filter((s) => s.tier === "T2").map((s) => s.publisher)).size;
  const out: Issue[] = [];
  if (d.trust === "official" && !official) out.push(err("trust", "Official needs a tier 1 source"));
  if (d.trust === "reported" && !(press >= 2 || (press >= 1 && official)))
    out.push(err("trust", "Reported needs two press outlets, or one plus an official source"));
  if (d.trust === "research" && !tiers.includes("T3")) out.push(err("trust", "Research needs a tier 3 source"));
  if (d.trust === "summary-pending" && !official) out.push(err("trust", "headline mode is for tier 1 items only"));
  const words = countWords(page.body);
  if (d.top ? words < 300 || words > 500 : words > 0)
    out.push(err("word-count", d.top ? `top story has ${words} words, expected 300 to 500` : "only a top story has a body"));
  return [...out, ...checkSources("", d.sources, refs), ...checkTags(d, refs), ...bannedPatterns(text), ...styleLint(text)];
}

export function checkDigest(page: Page, stories: Set<string>): Issue[] {
  const parsed = digest.safeParse(page.data);
  if (!parsed.success) return schemaIssues(parsed.error);
  const d = parsed.data;
  const about = [...d.stories, ...(d.questions ?? []).map((q) => q.section)];
  return [...missingLinks([...new Set(about)], stories, "story"), ...bannedPatterns(d.trend), ...styleLint(`${d.trend}\n${page.body}`)];
}
