import { attackById, conceptById, defendById, label } from "./content";
import { caseLink, cases, playbookLink, playbooks, stories } from "./pages";

const FACETS = ["role", "theme", "concept", "attack", "defend"] as const;
export type Facet = (typeof FACETS)[number];
export interface Hub { facet: Facet; tag: string; id: string; title: string; groups: { title: string; items: { href: string; title: string }[] }[] }

const name = (facet: Facet, id: string) =>
  facet === "concept" ? (conceptById.get(id)?.name ?? label(id))
    : facet === "attack" ? `${id} ${attackById.get(id)?.name ?? ""}`
      : facet === "defend" ? `${id} ${defendById.get(id)?.name ?? ""}` : label(id);

type Tagged = Partial<Record<Facet, readonly string[]>>;
/** One page per tag that is in use, with everything that carries it. */
export const hubs: Hub[] = FACETS.flatMap((facet) => {
  const has = (id: string) => (p: Tagged) => (p[facet] ?? []).includes(id);
  const all: Tagged[] = [...cases, ...playbooks, ...stories];
  const ids = [...new Set(all.flatMap((p) => p[facet] ?? []))].sort();
  return ids.map((id) => ({
    facet, id, tag: id.toLowerCase(), title: name(facet, id),
    groups: [
      { title: "Case studies", items: cases.filter(has(id)).map(caseLink) },
      { title: "Playbooks", items: playbooks.filter(has(id)).map(playbookLink) },
      { title: "Wire", items: stories.filter(has(id)).map((s) => ({ href: `/wire/${s.slug}/`, title: s.title })) },
      { title: "Drills", items: [...cases.filter(has(id)).map(caseLink), ...playbooks.filter(has(id)).map(playbookLink)].map((l) => ({ href: `/drills${l.href}`, title: l.title })) },
    ].filter((g) => g.items.length),
  }));
});
