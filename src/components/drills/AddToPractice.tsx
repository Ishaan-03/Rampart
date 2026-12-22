"use client";
import { toggleList } from "@/lib/practice";
import { BUTTON } from "./ui";
import { usePractice } from "./usePractice";

export function AddToPractice({ page }: { page: string }) {
  const { practice, update } = usePractice();
  const on = practice.list.includes(page);
  return <button type="button" className={BUTTON} aria-pressed={on} onClick={() => update((p) => toggleList(p, page))}>{on ? "Remove from practice" : "Add to practice"}</button>;
}
