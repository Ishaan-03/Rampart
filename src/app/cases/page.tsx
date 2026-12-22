import type { Metadata } from "next";
import { Browse } from "@/components/Browse";
import { cases } from "@/lib/pages";

export const metadata: Metadata = { title: "Casebook" };

export default function Index() {
  return (
    <>
      <h1>Casebook</h1>
      <p className="mt-2 text-muted">Real breaches, studied from the defender&apos;s side.</p>
      <Browse base="/cases/" items={cases.map(toItem)} />
    </>
  );
}

type Case = (typeof cases)[number];
/** The year in the address, as in the title. A breach of 2023 can become public in 2024. */
const year = (c: Case) => c.slug.match(/-(\d{4})$/)?.[1] ?? c.incident.disclosed.slice(0, 4);

const toItem = (c: Case) => ({
  slug: c.slug, title: c.title, summary: c.summary, note: `${c.org} · ${year(c)}`,
  facets: { Role: c.role, Theme: c.theme, Platform: c.platforms, "ATT&CK": c.attack, Year: [year(c)], Sector: [c.sector], Confidence: [c.confidence] },
});
