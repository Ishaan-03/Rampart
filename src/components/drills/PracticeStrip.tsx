"use client";
import Link from "next/link";
import { usePractice } from "./usePractice";

/** Shown on Today only once a page is on the practice list. */
export function PracticeStrip() {
  const n = usePractice().practice.list.length;
  return n ? <p className="mt-6 rounded-lg border border-line bg-surface p-4">Practice list: {n} {n === 1 ? "page" : "pages"}. <Link className="text-link underline" href="/drills/">Open drills</Link></p> : null;
}
