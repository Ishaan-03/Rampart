"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { label } from "@/lib/label";
import { accuracyByTag, today, type Deck } from "@/lib/practice";
import { read } from "@/lib/storage";
import { Flashcards } from "./Flashcards";
import { BUTTON } from "./ui";
import { exportPractice, importPractice, usePractice } from "./usePractice";

const noop = () => () => {};
export function Progress({ decks }: { decks: Deck[] }) {
  const { practice, update } = usePractice();
  const input = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  const pagesRead = useSyncExternalStore(noop, () => read<string[]>("pages-read", []).length, () => 0);
  const title = (page: string) => decks.find((d) => d.page === page)?.title ?? page;
  const hasData = practice.list.length > 0 || practice.results.length > 0;
  const save = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportPractice(practice)], { type: "application/json" }));
    a.download = `rampart-practice-${today(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const load = async (file?: File) => {
    if (!file) return;
    try { const next = importPractice(await file.text()); update(() => next); setNote("Your practice data is restored."); }
    catch (e) { setNote((e as Error).message); }
    if (input.current) input.current.value = "";
  };
  return (
    <div className="space-y-10">
      <section aria-labelledby="list"><h2 id="list">Your practice list</h2>
        {practice.list.length ? <ul className="mt-3 space-y-1">{practice.list.map((p) => <li key={p}><Link className="text-link underline" href={`/drills${p}`}>{title(p)}</Link></li>)}</ul>
          : <p className="mt-3">Empty. Open any page&apos;s drills and press “Add to practice” if you want its cards scheduled.</p>}
      </section>
      {practice.list.length > 0 && <Flashcards decks={decks} />}
      {practice.results.length > 0 && (
        <section aria-labelledby="accuracy"><h2 id="accuracy">Quiz accuracy by topic</h2>
          <ul className="mt-3 space-y-2">{accuracyByTag(practice).map((t) => <li key={t.tag}><strong>{label(t.tag)}: {t.percent}%</strong>{t.pages.length > 0 && <>, review {t.pages.map((p, i) => <span key={p}>{i > 0 && ", "}<Link className="text-link underline" href={p}>{title(p)}</Link></span>)}</>}</li>)}</ul>
        </section>
      )}
      <section aria-labelledby="backup"><h2 id="backup">Your data</h2>
        <p className="mt-3">Pages read: {pagesRead}. Everything stays in this browser.{hasData && " Browsers can clear their storage, so export a copy now and then."}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={BUTTON} onClick={save} disabled={!hasData}>Export</button>
          <button type="button" className={BUTTON} onClick={() => input.current?.click()}>Import</button>
          <input ref={input} type="file" accept="application/json" className="sr-only" tabIndex={-1} aria-label="Import file" onChange={(e) => load(e.target.files?.[0])} />
        </div>
        <p aria-live="polite" className="mt-2">{note}</p>
      </section>
    </div>
  );
}
