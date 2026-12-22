/**
 * The plain-code half of weekly maintenance.
 *   links    list every outside link in the content and data, one per line, for lychee
 *   sample   pick three random published pages for the claim re-check
 *   report   write one Markdown file per problem into the folder given, ready to become an issue
 */
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readState, writeState } from "./lib/state";

const [command, dir = "issues"] = process.argv.slice(2);
if (command === "links") {
  const text = globSync("{content/**/*.{md,mdx,yaml},data/*.yaml,automation/sources.yaml}").map((f) => readFileSync(f, "utf8")).join("\n");
  const urls = new Set((text.match(/https:\/\/[^\s"'<>)\]}`]+/g) ?? []).map((u) => u.replace(/[.,;:]+$/, "")));
  // An address with a shell variable in it is part of a command and not a link.
  console.log([...urls].filter((u) => !u.includes("$")).sort().join("\n"));
} else if (command === "sample") {
  const pages = globSync("content/{cases,playbooks}/*/index.mdx").map((p) => p.replaceAll("\\", "/"));
  const picked = pages.map((p) => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, p]) => p);
  writeState("recheck-pages.json", picked);
  console.log(`count=${picked.length}`);
} else if (command === "report") {
  mkdirSync(dir, { recursive: true });
  const issue = (title: string, body: string) => writeFileSync(path.join(dir, `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}.md`), `${title}\n${body}\n`);
  const feeds = Object.entries(readState<Record<string, { failures: number; lastOk?: string; lastError?: string }>>("feed-health.json", {})).filter(([, h]) => h.failures >= 3);
  if (feeds.length) issue("Feeds are failing", feeds.map(([id, h]) => `- **${id}**: ${h.failures} days in a row, last good fetch ${h.lastOk?.slice(0, 10) ?? "never"}. ${h.lastError ?? ""}`).join("\n"));
  const checks = existsSync("automation/state/recheck.json") ? (JSON.parse(readFileSync("automation/state/recheck.json", "utf8")) as { page: string; claim: string; source: string; result: string; note?: string }[]) : [];
  for (const c of checks.filter((x) => x.result === "contradicted")) issue(`Check a claim on ${c.page}`, `The weekly re-check found a mismatch. Correct the page with a dated note.\n\n- Claim: ${c.claim}\n- Source: ${c.source}\n- Note: ${c.note ?? ""}`);
} else throw new Error("Usage: maintenance.ts sample | report <folder>");
