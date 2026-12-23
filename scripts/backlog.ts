/**
 * Moves writing units through automation/backlog.yaml. Used by .github/workflows/content.yml.
 *   start               pick the next unit(s), mark them in progress, print their ids
 *   gate                read the reviewer's file and print pass=true or pass=false
 *   finish pass|blocked|paused "<reason>" <started-at>
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { parse, parseDocument, type YAMLMap, type YAMLSeq } from "yaml";
import { nextUnits, passes, type Review, type Unit } from "./lib/backlog";
import { logRun } from "./lib/state";

const FILE = "automation/backlog.yaml";
const REVIEW = "automation/state/review.json";
const dropReviews = () => [REVIEW, "automation/state/previous-review.json"].forEach((f) => rmSync(f, { force: true }));
const MAX_PAUSES = 4;
const [command, asked = "", reason, started] = process.argv.slice(2);
// Editing the parsed document keeps the comments and the one-line layout.
const doc = parseDocument(readFileSync(FILE, "utf8"));
const units = (doc.toJS() as { units: Unit[] }).units;
function set(id: string, change: Partial<Unit>) {
  const node = (doc.get("units") as YAMLSeq<YAMLMap>).items.find((u) => u.get("id") === id);
  for (const [k, v] of Object.entries(change)) if (v === undefined) node?.delete(k); else node?.set(k, v);
}
const save = () => writeFileSync(FILE, doc.toString({ lineWidth: 0 }));

if (command === "start") {
  const cadence = parse(readFileSync("automation/cadence.yaml", "utf8")) as Record<string, string>;
  const chosen = nextUnits(units, new Date().toISOString().slice(0, 10), cadence["playbooks-first-until"] ?? "");
  // A draft that goes on needs its last review. For a new unit, an old review would be about something else.
  if (chosen.some((u) => u.status === "queued")) dropReviews();
  for (const u of chosen) set(u.id, { status: "in-progress", reason: undefined, ...(u.status === "blocked" && { retried: true }) });
  save();
  // Sorted, because this is also the name of the draft's branch.
  console.log(chosen.map((u) => u.id).sort().join("-"));
} else if (command === "gate") {
  let verdict = { pass: false, why: "the reviewer left no review file" };
  try { if (existsSync(REVIEW)) verdict = passes(JSON.parse(readFileSync(REVIEW, "utf8")) as Review); } catch { verdict.why = "the review file is not valid JSON"; }
  console.log(`pass=${verdict.pass}\nwhy=${verdict.why.replace(/\s+/g, " ").slice(0, 400)}`);
} else if (command === "finish" && ["pass", "blocked", "paused"].includes(asked)) {
  const running = units.filter((u) => u.status === "in-progress");
  // A unit that never finishes must not hold up the queue.
  const result = asked === "paused" && running.some((u) => (u.pauses ?? 0) + 1 >= MAX_PAUSES) ? "blocked" : asked;
  if (result === "pass") for (const u of running) set(u.id, { status: "done", reason: undefined, pauses: undefined });
  if (result === "blocked") for (const u of running) set(u.id, { status: u.retried ? "parked" : "blocked", reason, pauses: undefined });
  if (result === "paused") for (const u of running) set(u.id, { pauses: (u.pauses ?? 0) + 1 });
  if (result === "pass") dropReviews();
  save();
  const start = started || new Date().toISOString();
  logRun({ job: "content", start, seconds: Math.round((Date.now() - Date.parse(start)) / 1000), result: result === "pass" ? "ok" : "degraded", items: result === "pass" ? running.length : 0, ...(result !== "pass" && { reason }) });
  console.log(`result=${result}`);
} else throw new Error("Usage: backlog.ts start | gate | finish pass|blocked|paused <reason> <started-at>");
