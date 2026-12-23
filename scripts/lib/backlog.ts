export interface Unit {
  id: string; kind: "case" | "playbook"; title: string; launch: boolean; status: "queued" | "in-progress" | "done" | "blocked" | "parked"; reason?: string; retried?: boolean; pauses?: number;
  relevance?: number; evidence?: number; recency?: number; uniqueness?: number; frequency?: number; interview?: number; links?: number;
}
const n = (v?: number) => v ?? 0;
/** Both kinds land on a 0 to 30 scale. */
export const score = (u: Unit) => (u.kind === "case" ? 2 * n(u.relevance) + 2 * n(u.evidence) + n(u.recency) + n(u.uniqueness) : 2 * (n(u.frequency) + n(u.interview) + n(u.links)));

const TRACKS: Record<string, string> = { CS: "cloud", CO: "cloud", DS: "devsecops", IA: "iam", CP: "platform" };
/** Launch units first. A playbook unit is two playbooks. Two of those per case until the date in cadence.yaml, then two cases per playbook unit. */
export function nextUnits(units: Unit[], today: string, playbooksFirstUntil: string): Unit[] {
  const running = units.filter((u) => u.status === "in-progress");
  if (running.length) return running;
  // A blocked unit has a draft and a review waiting, so it gets its second chance first, with everything that was written together.
  const again = units.filter((u) => u.status === "blocked" && !u.retried);
  if (again.length) return again.filter((u) => u.kind === again[0]?.kind).slice(0, again[0]?.kind === "case" ? 1 : 2);
  const open = units.filter((u) => u.status === "queued" && (u.kind === "playbook" || n(u.evidence) >= 3));
  const done = units.filter((u) => u.status === "done" && !u.launch);
  const batches = { case: done.filter((u) => u.kind === "case").length, playbook: Math.ceil(done.filter((u) => u.kind === "playbook").length / 2) };
  const playbooksFirst = today < playbooksFirstUntil;
  const launch = open.filter((u) => u.launch);
  const pool = launch.length ? launch : open;
  const best = [...pool].sort((a, b) => score(b) - score(a));
  // Round n of the cycle: playbook, playbook, case before the date, and playbook, case, case after it.
  let kind: Unit["kind"] = (playbooksFirst ? batches.playbook < 2 * (batches.case + 1) : batches.playbook < Math.floor(batches.case / 2) + 1) ? "playbook" : "case";
  if (launch.length) kind = best[0]?.kind ?? "case";
  if (!best.some((u) => u.kind === kind)) kind = kind === "case" ? "playbook" : "case";
  if (kind === "case") return best.filter((u) => u.kind === "case").slice(0, 1);
  // The track with the fewest finished playbooks goes first, so every track reaches ten.
  const track = (u: Unit) => TRACKS[u.id.slice(0, 2)] ?? "";
  const ready = (u: Unit) => units.filter((x) => x.kind === "playbook" && x.status === "done" && track(x) === track(u)).length;
  return best.filter((u) => u.kind === "playbook").sort((a, b) => (launch.length ? 0 : ready(a) - ready(b)) || score(b) - score(a)).slice(0, 2);
}

export interface Review { unit: string; score: number; blocking: string[]; fixes: string[]; checked_claims: { claim?: string; result: string }[] }
/** Gate 2. A contradicted claim blocks even if the reviewer forgot to say so. */
export function passes(r: Review): { pass: boolean; why: string } {
  if (!Array.isArray(r.blocking) || !Array.isArray(r.checked_claims) || typeof r.score !== "number") return { pass: false, why: "the review file is malformed" };
  if (r.blocking.length) return { pass: false, why: `blocking: ${r.blocking.join("; ")}` };
  const wrong = r.checked_claims.filter((c) => c.result === "contradicted");
  if (wrong.length) return { pass: false, why: `contradicted by its source: ${wrong.map((c) => c.claim ?? "a checked claim").join("; ")}` };
  const supported = r.checked_claims.filter((c) => c.result === "supported").length;
  if (supported < 10) return { pass: false, why: `only ${supported} claims confirmed against their source, 10 needed` };
  return r.score >= 85 ? { pass: true, why: `score ${r.score}` } : { pass: false, why: `score ${r.score}, 85 needed` };
}
