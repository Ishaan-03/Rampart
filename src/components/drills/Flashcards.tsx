"use client";
import Link from "next/link";
import { useState } from "react";
import { dueCards, rate, Rating, type Deck, type Due } from "@/lib/practice";
import { BUTTON, Drill } from "./ui";
import { usePractice } from "./usePractice";

const GRADES = [["Again", Rating.Again], ["Hard", Rating.Hard], ["Good", Rating.Good], ["Easy", Rating.Easy]] as const;

export function Flashcards({ decks }: { decks: Deck[] }) {
  const { practice, update } = usePractice();
  const [queue, setQueue] = useState<Due[]>();
  const [shown, setShown] = useState(false);
  const ready = dueCards(practice, decks, new Date());
  const card = queue?.[0];
  const grade = (g: (typeof GRADES)[number][1]) => {
    if (!card || !queue) return;
    update((p) => rate(p, card, g, new Date()));
    // A forgotten card comes round again in this sitting.
    setQueue([...queue.slice(1), ...(g === Rating.Again ? [{ ...card, fresh: false }] : [])]);
    setShown(false);
  };
  return (
    <Drill id="flashcards" title="Flashcards" intro="Say the answer aloud, then check it. Cards you know well come back less often.">
      {card ? (
        <>
          <p className="text-base text-muted" role="status">{queue?.length} left</p>
          <p className="font-semibold">{card.text.front}</p>
          {shown ? (
            <>
              <p>{card.text.back}</p>
              <p><Link className="text-link underline" href={card.page}>Open the page</Link></p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="How well did you know it?">
                {GRADES.map(([name, g]) => <button key={name} type="button" className={BUTTON} onClick={() => grade(g)}>{name}</button>)}
              </div>
            </>
          ) : <button type="button" className={BUTTON} onClick={() => setShown(true)}>Show the answer</button>}
        </>
      ) : ready.length ? <button type="button" className={BUTTON} onClick={() => setQueue(ready)}>Start {ready.length} cards</button>
        : <p role="status">{decks.some((d) => practice.list.includes(d.page)) ? "No cards to review right now." : "Press “Add to practice” to start scheduling these cards."}</p>}
    </Drill>
  );
}
