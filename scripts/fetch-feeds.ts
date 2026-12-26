/** Step 1 and 2 of the daily Wire: fetch feeds and diff the KEV list. Plain code, no Claude, no secrets. */
import { globSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { kevDiff, parseFeed, type FeedItem, type FeedSource, type KevEntry } from "./lib/feeds";
import { readState, writeState } from "./lib/state";
import { related, relevance } from "./lib/wire";

interface Health { etag?: string; modified?: string; lastOk?: string; failures: number; lastError?: string }
const MAX_BYTES = 12_000_000;
const MAX_AGE_DAYS = 7;
const now = new Date();
const { sources } = parse(readFileSync("automation/sources.yaml", "utf8")) as { sources: FeedSource[] };
const health = readState<Record<string, Health>>("feed-health.json", {});
const seen = readState<Record<string, string>>("seen-items.json", {});

/** Headlines that still need a summary. The writer gets the official text with them, because some links cannot be opened by it. */
interface Pending { file: string; url: string; title: string; text: string }
const saved = readState<Pending[]>("pending.json", []);
const pending: Pending[] = globSync("content/wire/**/*.md").flatMap((file) => {
  const story = parse(readFileSync(file, "utf8").split("---\n")[1] ?? "") as { trust: string; sources: { url: string; title: string }[] };
  const [source] = story.sources;
  return story.trust === "summary-pending" && source ? [{ file: file.replaceAll("\\", "/"), url: source.url, title: source.title, text: saved.find((p) => p.url === source.url)?.text ?? "" }] : [];
});
const textMissing = pending.some((p) => !p.text);

async function get(s: FeedSource): Promise<string | undefined> {
  const h = health[s.id];
  const headers: Record<string, string> = { "user-agent": "rampart-feed-reader", accept: "application/rss+xml, application/atom+xml, application/json, */*;q=0.5" };
  // A text is missing, so ask for the whole feed even if nothing is new in it.
  const known = !(textMissing && s.tier === "T1");
  if (known && h?.etag) headers["if-none-match"] = h.etag;
  if (known && h?.modified) headers["if-modified-since"] = h.modified;
  const res = await fetch(s.feed, { headers, signal: AbortSignal.timeout(20_000) });
  if (res.status === 304) return undefined;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.text();
  if (body.length > MAX_BYTES) throw new Error("feed is larger than expected");
  health[s.id] = { ...(h ?? { failures: 0 }), etag: res.headers.get("etag") ?? undefined, modified: res.headers.get("last-modified") ?? undefined };
  return body;
}

let kev = readState<{ version: string; known: string[]; recent: ReturnType<typeof kevDiff> }>("kev.json", { version: "", known: [], recent: [] });
const found: FeedItem[] = [];
const waiting = readState<{ items: FeedItem[] }>("inbox.json", { items: [] }).items;
await Promise.all(
  sources.filter((s) => s.verified !== "no").map(async (s) => {
    try {
      const body = await get(s);
      if (body !== undefined && s.type === "kev") {
        const d = JSON.parse(body) as { catalogVersion: string; vulnerabilities: KevEntry[] };
        if (!d.vulnerabilities?.length) throw new Error("KEV list is empty");
        // On the first run every entry is "new", so only the last 14 days are shown.
        const fresh = kevDiff(d.vulnerabilities, kev.known).filter((v) => now.getTime() - Date.parse(v.added) < 14 * 86_400_000);
        const recent = [...fresh, ...kev.recent].filter((v) => now.getTime() - Date.parse(v.added) < 14 * 86_400_000).sort((a, b) => b.added.localeCompare(a.added));
        kev = { version: d.catalogVersion, known: d.vulnerabilities.map((v) => v.cveID), recent };
      } else if (body !== undefined) found.push(...parseFeed(body, s));
      // Not modified since the last run. Whatever nobody handled then is still waiting.
      else found.push(...waiting.filter((i) => i.source === s.id));
      health[s.id] = { ...health[s.id], failures: 0, lastOk: now.toISOString(), lastError: undefined };
    } catch (e) {
      // One dead feed never stops the others.
      health[s.id] = { ...health[s.id], failures: (health[s.id]?.failures ?? 0) + 1, lastError: (e as Error).message };
    }
  }),
);

const exploited = new Set(kev.known);
const fresh = found
  .filter((i) => !seen[i.url] && now.getTime() - Date.parse(i.published) < MAX_AGE_DAYS * 86_400_000)
  .filter((i, n, all) => all.findIndex((x) => x.url === i.url) === n)
  .map((i) => {
    const others = related(i, found).slice(0, 3).map(({ source, title, url }) => ({ source, title, url }));
    return { ...i, relevance: relevance(i, exploited, others.length > 0), kev: i.cves.some((c) => exploited.has(c)), ...(others.length && { related: others }) };
  })
  .sort((a, b) => b.relevance - a.relevance)
  .map((i) => (i.relevance >= 5 ? i : { ...i, text: i.text.slice(0, 500) }));
for (const p of pending) p.text ||= found.find((i) => i.url === p.url)?.text ?? "";

writeState("inbox.json", { fetched: now.toISOString(), items: fresh });
writeState("pending.json", pending);
writeState("kev.json", kev);
writeState("feed-health.json", health);
const dead = Object.entries(health).filter(([, h]) => h.failures >= 3).map(([id]) => id);
console.log(`${fresh.length} new items, ${pending.length} headlines without a summary, ${kev.recent.length} KEV entries in 14 days, ${sources.filter((s) => s.verified === "no").length} feeds not verified yet`);
for (const [id, h] of Object.entries(health)) if (h.failures) console.log(`feed ${id}: failed ${h.failures} time(s): ${h.lastError}`);
if (dead.length) console.log(`::warning::Feeds failing three runs in a row: ${dead.join(", ")}`);
