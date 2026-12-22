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

const toItem = (c: (typeof cases)[number]) => ({
  slug: c.slug, title: c.title, summary: c.summary, note: `${c.org} · ${c.incident.disclosed.slice(0, 4)}`,
  facets: { Role: c.role, Theme: c.theme, Platform: c.platforms, "ATT&CK": c.attack, Year: [c.incident.disclosed.slice(0, 4)], Sector: [c.sector], Confidence: [c.confidence] },
});
