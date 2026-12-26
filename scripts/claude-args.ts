/** Prints the Claude tool allowlist for one job. Web access comes from the source registry, so it cannot drift. */
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import type { FeedSource } from "./lib/feeds";
import { FENCES } from "./lib/wire";

const job = process.argv[2] as "wire" | "writer" | "reviewer" | "recheck";
const { sources } = parse(readFileSync("automation/sources.yaml", "utf8")) as { sources: FeedSource[] };
const cited = Object.values(parse(readFileSync("data/citation-domains.yaml", "utf8")) as Record<string, string[]>).flat()
  .filter((d) => !d.includes("/")); // host/owner entries: a WebFetch rule can only name a whole host, which would be too wide
const hosts = (urls: string[]) => [...new Set(urls.map((u) => new URL(u).hostname))].sort();
const edits = (fence: keyof typeof FENCES) => FENCES[fence].flatMap((p) => { const g = p.endsWith("/") ? `${p}**` : p; return [`Edit(${g})`, `Write(${g})`]; });
// The KEV file sits on raw.githubusercontent.com, which also serves anyone's code. Only the fetch script needs it.
const read = ["Read", "Glob", "Grep"];
const web = hosts(sources.flatMap((s) => (s.type === "kev" ? [s.homepage] : [s.homepage, s.feed]))).flatMap((h) => [`WebFetch(domain:${h})`, `WebFetch(domain:www.${h.replace(/^www\./, "")})`]);
const research = [...web, ...cited.flatMap((d) => [`WebFetch(domain:${d})`, `WebFetch(domain:*.${d})`]), "WebSearch"];

const JOBS = {
  wire: { model: "sonnet", turns: 80, tools: [...read, ...edits("wire"), ...web] },
  writer: { model: "opus", turns: 200, tools: [...read, ...edits("content"), ...research, "Bash(npm run diagrams)", "Bash(npm run validate)", "Bash(npm run build)"] },
  recheck: { model: "sonnet", turns: 30, tools: [...read, ...edits("review"), ...research] },
  reviewer: { model: "sonnet", turns: 80, tools: [...read, ...edits("review"), ...research] },
};
const j = JOBS[job];
if (!j) throw new Error(`Unknown job "${job}"`);
// Without a command to run, the tool is taken away. Otherwise a session tries it, is refused, and may give up on its real job.
const none = j.tools.some((t) => t.startsWith("Bash")) ? "" : ' --disallowedTools "Bash"';
console.log(`--model ${j.model} --max-turns ${j.turns} --permission-mode dontAsk --allowedTools "${[...new Set(j.tools)].join(",")}"${none}`);
