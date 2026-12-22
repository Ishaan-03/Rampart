import { XMLParser } from "fast-xml-parser";

export interface FeedSource { id: string; name: string; tier: "T1" | "T2" | "T3"; type: "rss" | "json" | "kev"; feed: string; homepage: string; lang: string; licence: string; verified: string }
export interface FeedItem { source: string; tier: FeedSource["tier"]; title: string; url: string; published: string; text: string; cves: string[] }

// Entities stay literal: feeds are untrusted, and expansion is a known way to exhaust memory.
const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", processEntities: false, htmlEntities: false, parseTagValue: false });
const list = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const textOf = (v: unknown): string => (typeof v === "object" && v !== null ? String((v as Record<string, unknown>)["#text"] ?? "") : String(v ?? ""));

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const plain = (html: string) =>
  html.replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e: string) => ENTITIES[e] ?? "").replace(/&#(x[0-9a-f]+|\d+);/gi, (_, n: string) => {
    const code = n[0]?.toLowerCase() === "x" ? parseInt(n.slice(1), 16) : Number(n);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  }).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export const findCves = (text: string) => [...new Set(text.toUpperCase().match(/CVE-\d{4}-\d{4,}/g) ?? [])];

const TRACKING = /^(utm_|fbclid|gclid|mc_|ref$|source$)/i;
export function canonicalUrl(raw: string): string | undefined {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return undefined;
    u.protocol = "https:";
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
    u.pathname = u.pathname.replace(/\/+$/, "") || "/";
    return u.toString();
  } catch {
    return undefined;
  }
}

/** Long enough for a whole security notice. The inbox keeps less of the items that nobody will write about. */
const MAX_TEXT = 6000;
/** Reads JSON Feed. Kubernetes publishes the full text of each notice only there. */
function parseJsonFeed(body: string, source: FeedSource): FeedItem[] {
  const { items = [] } = JSON.parse(body) as { items?: Record<string, unknown>[] };
  return items.flatMap((e) => {
    const url = canonicalUrl(plain(textOf(e.url)));
    const title = plain(textOf(e.title ?? e.id));
    const date = new Date(textOf(e.date_published));
    if (!url || !title || Number.isNaN(date.getTime())) return [];
    // This field is text and not HTML. Cleaning it like HTML would eat "versions < 1.2 and > 1.0".
    const text = [e.summary, e.content_text].map(textOf).filter(Boolean).join(". ").replace(/\s+/g, " ").slice(0, MAX_TEXT);
    return [{ source: source.id, tier: source.tier, title, url, published: date.toISOString(), text, cves: findCves(`${title} ${text}`) }];
  });
}

/** Reads RSS 2.0, RSS 1.0, Atom and JSON Feed. Items without a title, a web link or a real date are dropped. */
export function parseFeed(body: string, source: FeedSource): FeedItem[] {
  if (source.type === "json") return parseJsonFeed(body, source);
  type Entry = Record<string, unknown> & { link?: string | Record<string, unknown> | (string | Record<string, unknown>)[] };
  const doc = xml.parse(body) as { rss?: { channel?: { item?: Entry | Entry[] } }; "rdf:RDF"?: { item?: Entry | Entry[] }; feed?: { entry?: Entry | Entry[] } };
  const entries = [...list(doc.rss?.channel?.item), ...list(doc["rdf:RDF"]?.item), ...list(doc.feed?.entry)];
  const out: FeedItem[] = [];
  for (const e of entries) {
    const links = list(e.link);
    const alternate = links.find((l): l is Record<string, unknown> => typeof l === "object" && (l["@rel"] ?? "alternate") === "alternate" && "@href" in l);
    const link = alternate?.["@href"] ?? textOf(links[0]);
    const url = canonicalUrl(plain(String(link)));
    const title = plain(textOf(e.title));
    const date = new Date(textOf(e.pubDate ?? e["dc:date"] ?? e.published ?? e.updated));
    if (!url || !title || Number.isNaN(date.getTime())) continue;
    const text = plain(textOf(e["content:encoded"] ?? e.description ?? e.summary ?? e.content)).slice(0, MAX_TEXT);
    out.push({ source: source.id, tier: source.tier, title, url, published: date.toISOString(), text, cves: findCves(`${title} ${text}`) });
  }
  return out;
}

export interface KevEntry { cveID: string; vendorProject: string; product: string; vulnerabilityName: string; dateAdded: string; dueDate: string }
/** Tools from the owner's own stack. A match gets a flag in the KEV panel. */
const STACK = /\b(aws|amazon|github|terraform|hashicorp|docker|kubernetes|trivy|aqua|okta|entra|azure active directory)\b/i;
export function kevDiff(today: KevEntry[], known: string[]) {
  const seen = new Set(known);
  return today.filter((v) => !seen.has(v.cveID)).map((v) => ({
    cve: v.cveID, vendor: v.vendorProject, product: v.product, name: v.vulnerabilityName, added: v.dateAdded, due: v.dueDate,
    inStack: STACK.test(`${v.vendorProject} ${v.product}`),
  }));
}
