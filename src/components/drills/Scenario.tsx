"use client";
import { useState } from "react";
import type { Graph } from "@/lib/schemas";
import { label } from "@/lib/label";
import { BUTTON, Drill, Feedback } from "./ui";

interface Move { text: string; to?: string; feedback?: string }
/** Fewest steps from the start to "done". */
function idealPath(g: Pick<Graph, "nodes" | "edges">): string[] {
  const start = g.nodes[0]?.id;
  if (!start) return [];
  const queue = [[start]];
  const seen = new Set([start]);
  for (let path = queue.shift(); path; path = queue.shift()) {
    const last = path.at(-1) as string;
    if (g.nodes.find((n) => n.id === last)?.type === "done") return path;
    for (const e of g.edges) if (e.from === last && !seen.has(e.to)) { seen.add(e.to); queue.push([...path, e.to]); }
  }
  return [];
}

export function Scenario({ graph }: { graph: Pick<Graph, "nodes" | "edges" | "drill"> }) {
  const first = graph.nodes[0]?.id ?? "";
  const [path, setPath] = useState([first]);
  const [wrong, setWrong] = useState<Move>();
  const [slips, setSlips] = useState(0);
  const name = (id: string) => { const n = graph.nodes.find((x) => x.id === id); return n?.label ?? (n?.type === "done" ? "Done" : label(n?.step ?? id)); };
  const here = path.at(-1) as string;
  const node = graph.nodes.find((n) => n.id === here);
  const real: Move[] = graph.edges.filter((e) => e.from === here).map((e) => ({ text: e.when ? `${label(e.when)}: ${name(e.to).toLowerCase()}` : name(e.to), to: e.to }));
  const traps: Move[] = graph.drill.wrong_moves.filter((w) => w.at === here).map((w) => ({ text: w.move, feedback: w.feedback }));
  // A fixed order that does not always put the right move first.
  const moves = [...real, ...traps].sort((a, b) => a.text.length - b.text.length || a.text.localeCompare(b.text));
  const over = node?.type === "done" || node?.type === "stop";
  const pick = (m: Move) => {
    if (m.to) { setPath([...path, m.to]); setWrong(undefined); } else { setWrong(m); setSlips(slips + 1); }
  };
  return (
    <Drill id="scenario" title="Scenario drill" intro="Day three, and this task lands on you. Choose what to do at each step.">
      <p><span className="text-muted">Now: </span><strong>{name(here)}</strong></p>
      {over ? (
        <div role="status" className="space-y-3">
          <p>{node.type === "done" ? "You reached the end of the playbook." : "You stopped and escalated, which is a correct ending on this branch."} Wrong turns: {slips}.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {[["Your path", path], ["Shortest path to done", idealPath(graph)]].map(([title, steps]) => (
              <div key={title as string}><h3 className="text-base">{title as string}</h3><ol className="list-decimal pl-5">{(steps as string[]).map((id, i) => <li key={i}>{name(id)}</li>)}</ol></div>
            ))}
          </div>
          <button type="button" className={BUTTON} onClick={() => { setPath([first]); setSlips(0); }}>Start again</button>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-start gap-2" role="group" aria-label="Your move">
            {moves.map((m) => <button key={m.text} type="button" className={`${BUTTON} text-left`} onClick={() => pick(m)}>{m.text}</button>)}
          </div>
          <Feedback right={wrong ? false : undefined}>{wrong?.feedback}</Feedback>
        </>
      )}
    </Drill>
  );
}
