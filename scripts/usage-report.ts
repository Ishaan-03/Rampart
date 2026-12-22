/** Adds up this month's GitHub Actions minutes, and switches the Claude steps off before the free allowance runs out. */
import { readFileSync, writeFileSync } from "node:fs";
import { billed, decide, LIMIT, project, type Job, type Usage } from "./lib/usage";
import { readState, writeState } from "./lib/state";

const repo = process.env.GITHUB_REPOSITORY;
const token = process.env.GH_TOKEN;
if (!repo || !token) throw new Error("GITHUB_REPOSITORY and GH_TOKEN are needed.");
async function api<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${repo}${path}`, { headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path || "/"}`);
  return (await res.json()) as T;
}
const now = new Date();
const month = now.toISOString().slice(0, 7);
const ids: number[] = [];
for (let page = 1; page <= 10; page++) {
  const { workflow_runs } = await api<{ workflow_runs: { id: number }[] }>(`/actions/runs?created=${encodeURIComponent(`>=${month}-01`)}&per_page=100&page=${page}`);
  ids.push(...workflow_runs.map((r) => r.id));
  if (workflow_runs.length < 100) break;
}
let minutes = 0;
// Ten at a time: quick, and far below GitHub's limit on parallel requests.
for (let i = 0; i < ids.length; i += 10)
  minutes += (await Promise.all(ids.slice(i, i + 10).map(async (id) => billed((await api<{ jobs: Job[] }>(`/actions/runs/${id}/jobs?filter=all&per_page=100`)).jobs)))).reduce((a, b) => a + b, 0);

const isPublic = !(await api<{ private: boolean }>("")).private;
const usage: Usage = { month, minutes, projected: project(minutes, now), switched: false };
const mode = readFileSync("automation/MODE", "utf8").trim();
const next = decide(mode, readState<Usage | null>("usage.json", null), usage, isPublic);
writeState("usage.json", { ...usage, switched: next.switched });
if (next.mode !== mode) writeFileSync("automation/MODE", `${next.mode}\n`);
console.log(`${minutes} minutes so far in ${month}, on course for ${usage.projected}. Limit ${LIMIT}. Mode: ${mode}${next.mode !== mode ? ` -> ${next.mode}` : ""}.`);
