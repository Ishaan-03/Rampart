import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { nextUnits, passes, score, type Review, type Unit } from "../../scripts/lib/backlog";

const c = (id: string, over: Partial<Unit> = {}): Unit => ({ id, kind: "case", title: id, launch: false, status: "queued", relevance: 4, evidence: 4, recency: 3, uniqueness: 3, ...over });
const p = (id: string, over: Partial<Unit> = {}): Unit => ({ id, kind: "playbook", title: id, launch: false, status: "queued", frequency: 3, interview: 3, links: 3, ...over });
const next = (units: Unit[], today = "2027-01-20") => nextUnits(units, today, "2027-03-01").map((u) => u.id);

describe("nextUnits", () => {
  it("finishes what is in progress first", () => expect(next([c("a"), c("b", { status: "in-progress" })])).toEqual(["b"]));
  it("writes launch units before anything else", () => expect(next([p("CS6", { frequency: 5 }), c("a", { launch: true })])).toEqual(["a"]));
  it("skips a case with thin evidence", () => expect(next([c("a", { evidence: 2 })])).toEqual([]));
  it("takes two playbooks, from the track that is furthest behind", () =>
    expect(next([p("CS6", { frequency: 5 }), p("IA3"), p("IA4"), p("CS7", { status: "done" })])).toEqual(["IA3", "IA4"]));
  it("writes two playbook units, then a case, until March", () => {
    const done = (n: number) => ["CP1", "CP2", "CP3", "CP4"].slice(0, n).map((id) => p(id, { status: "done" }));
    const open = [p("CP5"), p("IA3"), c("a")];
    expect(next([...done(0), ...open])).toEqual(["CP5", "IA3"]);
    expect(next([...done(2), ...open])).toEqual(["IA3", "CP5"]);
    expect(next([...done(4), ...open])).toEqual(["a"]);
    expect(next([...done(4), c("b", { status: "done" }), ...open])).toEqual(["IA3", "CP5"]);
  });
  it("writes two cases for each playbook unit after that", () => {
    const done = ["CP1", "CP2"].map((id) => p(id, { status: "done" }));
    const open = [p("IA3"), c("a")];
    const march = (units: Unit[]) => next(units, "2027-03-02");
    expect(march([...done, ...open])).toEqual(["a"]);
    expect(march([...done, c("b", { status: "done" }), ...open])).toEqual(["a"]);
    expect(march([...done, c("b", { status: "done" }), c("d", { status: "done" }), ...open])).toEqual(["IA3"]);
  });
  it("retries a blocked unit once", () => {
    expect(next([c("a", { status: "blocked" })])).toEqual(["a"]);
    expect(next([c("a", { status: "blocked", retried: true })])).toEqual([]);
  });
  it("retries what was written together, before anything new", () =>
    expect(next([p("CS6", { frequency: 5 }), p("CP2", { status: "blocked" }), p("CP3", { status: "blocked", links: 5 })])).toEqual(["CP2", "CP3"]));
});

describe("the real backlog", () => {
  const { units } = parse(readFileSync("automation/backlog.yaml", "utf8")) as { units: Unit[] };
  it("has unique ids, 24 launch units and scores in range", () => {
    expect(new Set(units.map((u) => u.id)).size).toBe(units.length);
    expect(units.filter((u) => u.launch)).toHaveLength(24);
    expect(units.every((u) => score(u) >= 0 && score(u) <= 30)).toBe(true);
  });
});

describe("passes", () => {
  const ok: Review = { unit: "a", score: 90, blocking: [], fixes: [], checked_claims: Array.from({ length: 10 }, () => ({ result: "supported" })) };
  it("accepts a good review", () => expect(passes(ok).pass).toBe(true));
  it.each<[string, Partial<Review>]>([
    ["a low score", { score: 84 }], ["a blocking issue", { blocking: ["invented source"] }],
    ["too few checked claims", { checked_claims: ok.checked_claims.slice(1) }],
    ["a contradicted claim", { checked_claims: [...ok.checked_claims, { result: "contradicted" }] }],
  ])("rejects %s", (_, change) => expect(passes({ ...ok, ...change }).pass).toBe(false));
  it("names the contradicted claim, so that the writer can fix it", () =>
    expect(passes({ ...ok, checked_claims: [{ claim: "It took six weeks", result: "contradicted" }] }).why).toContain("It took six weeks"));
  it("rejects a malformed file", () => expect(passes({} as Review).pass).toBe(false));
});
