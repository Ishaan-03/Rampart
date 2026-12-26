import type { FeedItem } from "./feeds";
import { domainAllowed } from "./rules";

const STOP = new Set("a an and are as at by for from has have in into is it its new of on or over says that the to via was were will with after".split(" "));
const words = (t: string) => new Set(t.toLowerCase().match(/[a-z0-9][a-z0-9.-]+/g)?.filter((w) => !STOP.has(w)) ?? []);
export function similarity(a: string, b: string): number {
  const [x, y] = [words(a), words(b)];
  const shared = [...x].filter((w) => y.has(w)).length;
  return shared / Math.max(1, x.size + y.size - shared);
}

export interface Story { slug: string; title: string; urls: string[]; cves: string[] }
/** Same link, or same CVE with a related title, or a very close title. A shared CVE alone can be two different stories. */
export function matchStory(item: Pick<FeedItem, "title" | "url" | "cves">, stories: Story[]): Story | undefined {
  return stories.find((s) => s.urls.includes(item.url))
    ?? stories.find((s) => s.cves.some((c) => item.cves.includes(c)) && similarity(s.title, item.title) >= 0.2)
    ?? stories.find((s) => similarity(s.title, item.title) >= 0.6);
}

const TOPICS: [RegExp, number][] = [
  [/\b(aws|azure|gcp|google cloud|cloudtrail|s3 bucket|ec2|lambda|entra|cloud (account|storage|security))\b/i, 3],
  [/\b(iam|identity|oauth|saml|oidc|sso|mfa|passkeys?|okta|credentials?|passwords?|account takeovers?|phishing|session tokens?|access tokens?)\b/i, 3],
  [/\b(ci\/cd|pipeline|github actions|supply[- ]chain|npm|pypi|malicious packages?|backdoor(ed)?|third[- ]party|vendor breach|terraform|build system)\b/i, 3],
  [/\b(kubernetes|docker|containers?|trivy|helm)\b/i, 2],
  [/\b(saas|salesforce|snowflake|slack|servicenow|workday|zendesk|hubspot|atlassian|confluence|jira|microsoft 365|itsm|integrations?)\b/i, 1],
  [/\b(breach(es|ed)?|ransomware|stolen data|data leak)\b/i, 1],
  [/\b(france|french|cnil|anssi|gdpr|european union|nis ?2)\b/i, 2],
];
const EXPLOITED = /\b(zero[- ]days?|0[- ]days?|actively exploit(ed|ing)|exploited (in|as|by)|under (active )?(attack|exploitation)|exploitation active|faille exploitée)\b/i;
/** 0 to 10. Items at 5 or more can publish. Being exploited right now is worth three points, and a second outlet with the same story two. */
export function relevance(item: Pick<FeedItem, "title" | "text" | "cves">, kev: Set<string>, reportedElsewhere = false): number {
  const text = `${item.title} ${item.text}`;
  const topic = TOPICS.reduce((n, [re, points]) => n + (re.test(text) ? points : 0), 0);
  const exploited = item.cves.some((c) => kev.has(c)) || EXPLOITED.test(text) ? 3 : 0;
  const score = topic + exploited;
  // Two outlets make a story safer to publish, but not relevant on their own.
  return Math.min(10, score + (reportedElsewhere && score >= 3 ? 2 : 0));
}

type Titled = Pick<FeedItem, "source" | "title" | "url" | "published" | "cves">;
/** Words that some outlets write with a capital letter, but that name nobody. */
const COMMON = new Set("access attack attacks breach breaches campaign cloud code critical customer customers data dans defense december exploited firms flaw flaws group hackers hacked impacting issues january launches million multiples november october open other over patch patching platform projects records release reports risk security server servers services source system systems targets this three type types urgent users vendor vulnerabilities vulnerability vulnérabilité vulnérabilités warns with zero-day zero-days".split(" "));
const names = (title: string) => new Set(title.match(/(?<![\w-])\p{Lu}[\p{L}\w-]{3,}/gu)?.map((n) => n.toLowerCase()).filter((n) => !COMMON.has(n)) ?? []);
/** Other outlets that seem to report the same story: the same CVE, or the same rare name in the title within five days. Only a hint for the writer. */
export function related<T extends Titled>(item: T, all: T[]): T[] {
  const mine = names(item.title);
  // A name in more than four titles, such as Microsoft, says nothing about the story.
  const rare = [...mine].filter((n) => all.filter((x) => names(x.title).has(n)).length <= 4);
  return all.filter((x) => x.source !== item.source && Math.abs(Date.parse(x.published) - Date.parse(item.published)) < 5 * 86_400_000
    && (x.cves.some((c) => item.cves.includes(c)) || rare.some((n) => names(x.title).has(n))));
}

export interface Report { publisher: string; tier: "T1" | "T2" | "T3"; url: string; basedOn?: string; victim?: boolean; denies?: boolean; ownFindings?: boolean }
export type Verdict = { publish: true; trust: "official" | "reported" | "research" | "disputed" } | { publish: false; reason: string };
/** The automatic publish rules of docs/SPEC.md, section 9. */
export function judge(reports: Report[], claim?: { byAttacker: boolean }): Verdict {
  const official = reports.filter((r) => r.tier === "T1" || r.victim);
  const press = reports.filter((r) => r.tier === "T2" && !r.victim);
  if (claim?.byAttacker && !official.some((r) => !r.denies))
    return { publish: false, reason: "an attacker's claim waits for the victim or an authority" };
  // Two outlets that rely on the same original count as one.
  const origins = new Set(press.map((r) => r.basedOn ?? r.publisher));
  const backed = origins.size >= 2 || (origins.size === 1 && official.length > 0);
  if (reports.some((r) => r.denies)) return backed ? { publish: true, trust: "disputed" } : { publish: false, reason: "denied and not corroborated" };
  if (official.length) return { publish: true, trust: "official" };
  if (backed) return { publish: true, trust: "reported" };
  if (reports.some((r) => r.tier === "T3" && r.ownFindings)) return { publish: true, trust: "research" };
  return { publish: false, reason: press.length ? "one press original so far" : "no source that may publish alone" };
}

/** What headline mode may publish: official, relevant, and only links that the validator accepts. One bad link must not cost the whole day. */
export const headlines = <T extends Pick<FeedItem, "tier" | "url"> & { relevance: number }>(items: T[], domains: string[], max = 8): T[] =>
  items.filter((i) => i.tier === "T1" && i.relevance >= 5 && domainAllowed(i.url, domains)).slice(0, max);
/** Some feeds use a bare number as the title. Say whose number it is, and keep it short. */
export const headline = (title: string, source: string) => {
  const full = /^[A-Z]+(-\d+)+$/.test(title.trim()) ? `${title.trim()}: new notice in the ${source}` : title.trim();
  return full.length > 110 ? `${full.slice(0, 107)}...` : full;
};

export interface Queued { url: string; title: string; firstQueued: string }
const HOLD_HOURS = 72;
export function sweepQueue<T extends Queued>(queue: T[], now: Date): { keep: T[]; dropped: T[] } {
  const old = (q: T) => now.getTime() - Date.parse(q.firstQueued) > HOLD_HOURS * 3_600_000;
  return { keep: queue.filter((q) => !old(q)), dropped: queue.filter(old) };
}

/** The fence around each Claude step. Paths come from git, relative to the repo root. */
export const FENCES = {
  wire: ["content/wire/", "content/digests/", "automation/state/"],
  content: ["content/cases/", "content/playbooks/", "public/diagrams/", "automation/state/", "automation/backlog.yaml", "data/glossary.yaml"],
  review: ["automation/state/"],
} as const;
export const outsideFence = (paths: string[], fence: keyof typeof FENCES) =>
  paths.filter((p) => p.split("/").includes("..") || !FENCES[fence].some((f) => (f.endsWith("/") ? p.startsWith(f) : p === f)));
