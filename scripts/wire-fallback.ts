/** Fallback C: when Claude is unavailable, publish tier 1 headlines marked "Summary pending". */
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse, stringify } from "yaml";
import type { FeedItem, FeedSource } from "./lib/feeds";
import { logRun, readState, writeState } from "./lib/state";
import { loadRefs } from "./lib/validate-site";
import { headline, headlines } from "./lib/wire";

const start = new Date();
const { sources } = parse(readFileSync("automation/sources.yaml", "utf8")) as { sources: FeedSource[] };
const inbox = readState<{ items: (FeedItem & { relevance: number; kev: boolean })[] }>("inbox.json", { items: [] });
const seen = readState<Record<string, string>>("seen-items.json", {});
let written = 0;
// Eight stories a day at most, also when the job runs twice.
const [year, month, day] = start.toISOString().slice(0, 10).split("-");
const room = Math.max(0, 8 - globSync(`content/wire/${year}/${month}/${day}-*.md`).length);
for (const item of headlines(inbox.items, loadRefs().domains, room)) {
  const source = sources.find((s) => s.id === item.source);
  if (!source) continue;
  const slug = item.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
  const [y, m, d] = start.toISOString().slice(0, 10).split("-") as [string, string, string];
  const file = path.join("content/wire", y, m, `${d}-${slug}.md`);
  if (!slug || existsSync(file)) continue;
  const data = {
    title: headline(item.title, source.name),
    firstSeen: start.toISOString(), published: item.published, trust: "summary-pending", stage: "developing", relevance: item.relevance,
    role: ["cloud-security"], theme: ["misconfiguration"], concept: ["posture.cspm"], cves: item.cves, kev: item.kev,
    summary: `${source.name} published this notice. The summary is pending, so follow the official link for details.`,
    whyItMatters: "Pending. The next full run adds this.",
    sources: [{ id: "s1", title: item.title, url: item.url, publisher: source.name, tier: "T1", published: item.published, supports: ["summary"] }],
    story: slug,
  };
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `---\n${stringify(data)}---\n`);
  seen[item.url] = start.toISOString();
  written++;
}
writeState("seen-items.json", seen);
logRun({ job: "wire-daily", start: start.toISOString(), seconds: Math.round((Date.now() - start.getTime()) / 1000), result: "degraded", items: written, reason: "Claude step unavailable, headline mode" });
console.log(`Headline mode wrote ${written} item(s).`);
