import type { Metadata } from "next";
import Link from "next/link";
import { Progress } from "@/components/drills/Progress";
import { allDrills } from "@/lib/drills";

export const metadata: Metadata = { title: "Drills" };

export default function Drills() {
  return (
    <div className="max-w-3xl">
      <h1>Drills</h1>
      <p className="mt-2 mb-8 text-muted">Optional practice for pages you have read.</p>
      <Progress decks={allDrills.map((d) => ({ page: d.href, title: d.title, cards: d.cards }))} />
      <h2 className="mt-10">Every page with drills</h2>
      {allDrills.length ? <ul className="mt-3 space-y-1">{allDrills.map((d) => <li key={d.href}><Link prefetch={false} className="text-link underline" href={`/drills${d.href}`}>{d.title}</Link></li>)}</ul> : <p className="mt-3">Nothing published yet.</p>}
    </div>
  );
}
