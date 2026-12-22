import Link from "next/link";
import { PracticeStrip } from "@/components/drills/PracticeStrip";
import { cases, playbooks, wire } from "#content";

interface Listed { slug: string; title: string; summary: string; lastVerified: string; status: string }
const newest = (items: Listed[]) =>
  items.filter((i) => i.status === "published").sort((a, b) => b.lastVerified.localeCompare(a.lastVerified))[0];

export default function Today() {
  const stories = [...wire].sort((a, b) => b.published.localeCompare(a.published) || b.relevance - a.relevance).slice(0, 3);
  const latest = [
    { kind: "Case study", base: "/cases/", item: newest(cases) },
    { kind: "Playbook", base: "/playbooks/", item: newest(playbooks) },
  ];
  return (
    <>
      <h1>Today</h1>
      <PracticeStrip />
      <section aria-labelledby="stories" className="mt-8">
        <h2 id="stories">Top stories</h2>
        {stories.length === 0 && <p className="mt-3 text-muted">The Wire has not run yet. Stories appear here after its first daily run.</p>}
        <ul className="mt-4 grid gap-4 lg:grid-cols-3">
          {stories.map((s) => (
            <li key={s.slug} className="rounded-lg border border-line bg-surface p-5">
              <h3><Link className="text-link" href={`/wire/${s.slug}/`}>{s.title}</Link></h3>
              <p className="mt-2 text-base">{s.summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="newest" className="mt-12">
        <h2 id="newest">Newest reading</h2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {latest.map(({ kind, base, item }) => (
            <li key={kind} className="rounded-lg border border-line bg-surface p-5">
              <p className="text-sm text-muted">{kind}</p>
              {item ? (
                <>
                  <h3><Link className="text-link" href={`${base}${item.slug}/`}>{item.title}</Link></h3>
                  <p className="mt-2 text-base">{item.summary}</p>
                </>
              ) : <p className="mt-1">Nothing published yet.</p>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
