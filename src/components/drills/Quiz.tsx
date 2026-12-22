"use client";
import Link from "next/link";
import { useState } from "react";
import { addResult, today } from "@/lib/practice";
import type { Quiz as QuizData } from "@/lib/schemas";
import { BUTTON, Drill, Feedback } from "./ui";
import { usePractice } from "./usePractice";

const anchor = (section: string) => section.toLowerCase().replace(/['’,?]/g, "").replace(/[^a-z0-9]+/g, "-");

/** `stories` is for the weekly quiz, where each question points at a Wire story instead of a section of one page. */
export function Quiz({ questions, page, tags, stories }: { questions: QuizData["questions"]; page: string; tags: string[]; stories?: Record<string, string> }) {
  const { update } = usePractice();
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number>();
  const [right, setRight] = useState(0);
  const q = questions[at];
  const next = () => {
    const score = right + (picked !== undefined && q?.options[picked]?.correct ? 1 : 0);
    setRight(score);
    setPicked(undefined);
    setAt(at + 1);
    if (at + 1 === questions.length) update((p) => addResult(p, { page, tags, right: score, total: questions.length, date: today(new Date()) }));
  };
  return (
    <Drill id="quiz" title="Quiz" intro={`${questions.length} questions, one right answer each.`}>
      {q ? (
        <>
          <fieldset>
            <legend className="font-semibold">{at + 1}. {q.question}</legend>
            {q.options.map((o, i) => (
              <label key={o.text} className="tap mt-1 w-full gap-3">
                <input type="radio" className="size-5" name={q.id} checked={picked === i} disabled={picked !== undefined && picked !== i} onChange={() => setPicked(i)} />
                {o.text}
              </label>
            ))}
          </fieldset>
          <Feedback right={picked === undefined ? undefined : !!q.options[picked]?.correct}>{picked !== undefined && q.options[picked]?.why}</Feedback>
          {picked !== undefined && (
            <>
              <details><summary className="tap cursor-pointer text-link">Why the other options are wrong or right</summary>
                <ul className="list-disc space-y-2 pl-5">{q.options.filter((_, i) => i !== picked).map((o) => <li key={o.text}><strong>{o.text}{o.correct ? " (right)" : ""}:</strong> {o.why}</li>)}</ul>
              </details>
              <p><Link className="text-link underline" href={stories ? `/wire/${q.section}/` : `${page}#${anchor(q.section)}`}>Re-read: {stories?.[q.section] ?? q.section}</Link></p>
              <button type="button" className={BUTTON} onClick={next}>{at + 1 < questions.length ? "Next question" : "See the result"}</button>
            </>
          )}
        </>
      ) : (
        <div role="status"><p>You got {right} of {questions.length}.</p><button type="button" className={`${BUTTON} mt-3`} onClick={() => { setAt(0); setRight(0); }}>Try again</button></div>
      )}
    </Drill>
  );
}
