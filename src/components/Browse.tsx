"use client";
import Link from "next/link";
import { useState } from "react";

export interface BrowseItem { slug: string; title: string; summary: string; note: string; facets: Record<string, string[]> }
const human = (id: string) => id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

export function Browse({ items, base }: { items: BrowseItem[]; base: string }) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const facets = Object.keys(items[0]?.facets ?? {});
  const shown = items.filter((i) => Object.entries(picked).every(([f, v]) => !v || i.facets[f]?.includes(v)));
  if (!items.length) return <p className="mt-8">Nothing published yet.</p>;
  return (
    <>
      <form className="mt-6 flex flex-wrap gap-4" aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
        {facets.map((f) => (
          <label key={f} className="text-base text-muted">
            <span className="block">{f}</span>
            <select className="min-h-11 rounded-md border border-line bg-surface px-2 text-text" value={picked[f] ?? ""} onChange={(e) => setPicked({ ...picked, [f]: e.target.value })}>
              <option value="">All</option>
              {[...new Set(items.flatMap((i) => i.facets[f] ?? []))].sort().map((v) => <option key={v} value={v}>{human(v)}</option>)}
            </select>
          </label>
        ))}
      </form>
      <p className="mt-4 text-base text-muted" aria-live="polite">{shown.length} of {items.length} shown</p>
      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {shown.map((i) => (
          <li key={i.slug} className="rounded-lg border border-line bg-surface p-5">
            <p className="text-base text-muted">{i.note}</p>
            <h2 className="text-xl!"><Link prefetch={false} className="text-link" href={`${base}${i.slug}/`}>{i.title}</Link></h2>
            <p className="mt-2 text-base">{i.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
