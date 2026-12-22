import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { checkGraph } from "../../scripts/lib/graph";
import { cards, graph, quiz, type Graph } from "../../src/lib/schemas";

const good = () =>
  graph.parse(
    parse(`
id: sample
nodes:
  - { id: ask, type: step, step: before-you-start }
  - { id: prod, type: decision, label: "Is it production?" }
  - { id: escalate, type: stop, label: "Escalate" }
  - { id: fix, type: step, step: fix-it }
  - { id: done, type: done }
edges:
  - { from: ask, to: prod }
  - { from: prod, to: escalate, when: "yes" }
  - { from: prod, to: fix, when: "no" }
  - { from: fix, to: done }
drill:
  wrong_moves:
    - { at: ask, move: "Skip it", feedback: "Scope comes first." }
`),
  );
const steps = ["before-you-start", "fix-it"];
const broken = (change: (g: Graph) => void) => {
  const g = good();
  change(g);
  return checkGraph(g, steps).join("\n");
};

describe("checkGraph", () => {
  it("accepts a sound graph", () => expect(checkGraph(good(), steps)).toEqual([]));
  it("rejects an unreachable node", () =>
    expect(broken((g) => g.nodes.push({ id: "island", type: "done" }))).toMatch(/island cannot be reached/));
  it("rejects a decision with one labelled exit", () =>
    expect(broken((g) => { g.edges = g.edges.filter((e) => e.to !== "escalate"); })).toMatch(/two labelled exits/));
  it("rejects a loop with no way out", () =>
    expect(broken((g) => { g.edges[3] = { from: "fix", to: "ask" }; g.edges[1] = { from: "prod", to: "fix", when: "yes" }; }))
      .toMatch(/never reaches/));
  it("rejects a step missing from the graph", () =>
    expect(checkGraph(good(), [...steps, "forgotten"]).join()).toMatch(/forgotten is missing/));
  it("rejects an edge to nowhere", () =>
    expect(broken((g) => g.edges.push({ from: "fix", to: "ghost" }))).toMatch(/unknown node/));
});

describe("drill schemas", () => {
  const q = (correct: boolean[]) => ({
    questions: Array.from({ length: 5 }, (_, i) => ({
      id: `q${i}`, question: "?", section: "story",
      options: correct.map((c, j) => ({ text: `o${j}`, correct: c, why: "because" })),
    })),
  });
  it("needs exactly one correct answer", () => {
    expect(quiz.safeParse(q([true, false, false])).success).toBe(true);
    expect(quiz.safeParse(q([true, true, false])).success).toBe(false);
    expect(quiz.safeParse(q([false, false, false])).success).toBe(false);
  });
  it("needs an explanation for every option", () => {
    const bad = q([true, false, false]);
    bad.questions[0]!.options[1]!.why = "";
    expect(quiz.safeParse(bad).success).toBe(false);
  });
  it("needs at least five cards", () => expect(cards.safeParse({ cards: [] }).success).toBe(false));
});
