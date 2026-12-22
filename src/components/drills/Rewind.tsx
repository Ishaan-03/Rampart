"use client";
import { useState } from "react";
import { BUTTON, Drill, Feedback } from "./ui";

export interface Situation { situation: string; choices: string[]; best: number; feedback: string }
export function Rewind({ situations }: { situations: Situation[] }) {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number>();
  const s = situations[at];
  return (
    <Drill id="rewind" title="Rewind drill" intro="You are the cloud engineer at this company, before the breach.">
      {s ? (
        <>
          <p className="font-semibold">{s.situation}</p>
          <div className="flex flex-col items-start gap-2" role="group" aria-label="Your move">
            {s.choices.map((c, i) => <button key={c} type="button" aria-pressed={picked === i} className={`${BUTTON} text-left`} onClick={() => setPicked(i)}>{c}</button>)}
          </div>
          <Feedback right={picked === undefined ? undefined : picked === s.best}>{s.feedback}</Feedback>
          {picked !== undefined && <button type="button" className={BUTTON} onClick={() => { setAt(at + 1); setPicked(undefined); }}>{at + 1 < situations.length ? "Next situation" : "Finish"}</button>}
        </>
      ) : <div role="status"><p>That is every situation on this page.</p><button type="button" className={`${BUTTON} mt-3`} onClick={() => setAt(0)}>Start again</button></div>}
    </Drill>
  );
}
