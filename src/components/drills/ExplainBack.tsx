"use client";
import { useEffect, useState } from "react";
import { gradingPrompt } from "@/lib/practice";
import { BUTTON, Drill } from "./ui";

interface Props { title: string; prompt: string; rubric: string[]; reference: string; interview: { question: string }[] }
export function ExplainBack({ title, prompt, rubric, reference, interview }: Props) {
  const [answer, setAnswer] = useState("");
  const [open, setOpen] = useState(false);
  const [ticked, setTicked] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [left, setLeft] = useState<number>();
  const [question, setQuestion] = useState(prompt);

  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  const text = () => gradingPrompt({ title, prompt: question, rubric, reference, answer });
  const copy = async () => {
    // Opened first: browsers block a new tab that does not follow the click directly.
    window.open("https://claude.ai/new", "_blank", "noopener");
    try { await navigator.clipboard.writeText(text()); setNote("The grading prompt is copied. Paste it into the chat that opened."); }
    catch { setNote("Copying was blocked. Select your answer and copy it by hand."); }
  };
  const startInterview = () => {
    const pool = [prompt, ...interview.map((i) => i.question)];
    setQuestion(pool[Math.floor(Math.random() * pool.length)] ?? prompt);
    setAnswer(""); setOpen(false); setTicked([]); setLeft(120);
  };
  return (
    <Drill id="explain" title="Explain it back" intro="Answer in your own words, then grade yourself or ask your own Claude chat.">
      <p className="font-semibold">{question}</p>
      <button type="button" className={BUTTON} onClick={startInterview}>Interview mode: random question, 2 minutes</button>
      {left !== undefined && <p role="timer">{left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left` : "Time is up. Finish your sentence, then check the rubric."}</p>}
      <label className="block">Your answer
        <textarea className="mt-1 block min-h-36 w-full rounded-md border border-line bg-bg p-3" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BUTTON} disabled={!answer.trim()} onClick={() => setOpen(true)}>Grade it myself</button>
        <button type="button" className={BUTTON} disabled={!answer.trim()} onClick={copy}>Grade with Claude</button>
        {answer.trim() && <a className={BUTTON} href={`claude://claude.ai/new?q=${encodeURIComponent(text())}`}>Open in the Claude desktop app</a>}
      </div>
      <p aria-live="polite">{note}</p>
      {open && (
        <fieldset><legend className="font-semibold">Tick what you covered: {ticked.length} of {rubric.length}</legend>
          {rubric.map((r, i) => <label key={r} className="tap w-full gap-3"><input type="checkbox" className="size-5" checked={ticked.includes(i)} onChange={() => setTicked(ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i])} />{r}</label>)}
          <p className="mt-3"><strong>Reference answer:</strong> {reference}</p>
        </fieldset>
      )}
    </Drill>
  );
}
