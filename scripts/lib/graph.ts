import type { Graph } from "../../src/lib/schemas";

/** Playbook graph rules (docs/SPEC.md, section 10). Returns one message per broken rule. */
export function checkGraph(g: Graph, mdxSteps: string[]): string[] {
  const errors: string[] = [];
  const nodes = new Map(g.nodes.map((n) => [n.id, n]));
  if (nodes.size !== g.nodes.length) errors.push("two nodes share an id");

  const next = new Map<string, string[]>(g.nodes.map((n) => [n.id, []]));
  const previous = new Map<string, string[]>(g.nodes.map((n) => [n.id, []]));
  for (const e of g.edges) {
    if (!nodes.has(e.from) || !nodes.has(e.to)) {
      errors.push(`edge ${e.from} -> ${e.to} uses an unknown node`);
      continue;
    }
    next.get(e.from)?.push(e.to);
    previous.get(e.to)?.push(e.from);
  }

  const reach = (starts: string[], links: Map<string, string[]>) => {
    const seen = new Set(starts);
    const queue = [...starts];
    for (let id = queue.pop(); id !== undefined; id = queue.pop())
      for (const to of links.get(id) ?? [])
        if (!seen.has(to)) {
          seen.add(to);
          queue.push(to);
        }
    return seen;
  };

  const start = g.nodes[0]?.id;
  const fromStart = start ? reach([start], next) : new Set<string>();
  const ends = g.nodes.filter((n) => n.type === "stop" || n.type === "done").map((n) => n.id);
  const toEnd = reach(ends, previous);

  for (const n of g.nodes) {
    const exits = g.edges.filter((e) => e.from === n.id);
    if (!fromStart.has(n.id)) errors.push(`node ${n.id} cannot be reached from ${start}`);
    if (!toEnd.has(n.id)) errors.push(`node ${n.id} never reaches a done or stop node`);
    if (n.type === "step" && !n.step) errors.push(`step node ${n.id} names no MDX step`);
    if (n.type === "step" && n.step && !mdxSteps.includes(n.step))
      errors.push(`step node ${n.id} points at missing MDX step ${n.step}`);
    if (n.type === "step" && exits.length > 1) errors.push(`step ${n.id} branches, use a decision node`);
    if ((n.type === "decision" || n.type === "stop") && !n.label) errors.push(`${n.type} ${n.id} has no label`);
    if (n.type === "decision" && exits.filter((e) => e.when).length < 2)
      errors.push(`decision ${n.id} needs at least two labelled exits`);
    if (n.type === "decision" && exits.some((e) => !e.when)) errors.push(`decision ${n.id} has an unlabelled exit`);
    if ((n.type === "stop" || n.type === "done") && exits.length) errors.push(`end node ${n.id} has an exit`);
  }
  if (!g.nodes.some((n) => n.type === "done")) errors.push("no done node");
  for (const step of mdxSteps)
    if (!g.nodes.some((n) => n.step === step)) errors.push(`MDX step ${step} is missing from the graph`);
  for (const w of g.drill.wrong_moves)
    if (!nodes.has(w.at)) errors.push(`wrong move points at unknown node ${w.at}`);
  return errors;
}
