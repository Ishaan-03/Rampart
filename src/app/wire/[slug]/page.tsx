import type { Metadata } from "next";
import Link from "next/link";
import { TierChip } from "@/components/Badges";
import { Trust } from "@/components/Trust";
import { label } from "@/lib/content";
import { caseLink, cases, params, playbookLink, playbooks, stories } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => params(stories);
type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return stories.find((s) => s.slug === slug); };
export async function generateMetadata(props: Props): Promise<Metadata> { const s = await find(props); return s ? { title: s.title, description: s.summary } : { title: "Wire" }; }

export default async function Story(props: Props) {
  const s = await find(props);
  if (!s) return <p>The Wire has not published a story yet.</p>;
  const shared = (p: { theme: string[]; concept: string[] }) => p.theme.filter((t) => s.theme.includes(t as never)).length + 2 * p.concept.filter((c) => s.concept.includes(c)).length;
  const deeper = [...cases.map((c) => ({ n: shared(c), ...caseLink(c) })), ...playbooks.map((p) => ({ n: shared(p), ...playbookLink(p) }))].filter((x) => x.n > 1).sort((a, b) => b.n - a.n).slice(0, 4);
  return (
    <article className="prose" data-pagefind-body data-reading>
      <p className="text-base text-muted"><Trust value={s.trust} /> · {label(s.stage)} · {s.published.slice(0, 10)}</p>
      <h1>{s.title}</h1>
      <p>{s.summary}</p>
      <h2>Why it matters for a defender</h2>
      <p>{s.whyItMatters}</p>
      <p className="text-base text-muted">For: {s.role.map(label).join(", ")}.{s.cves.length > 0 && ` ${s.cves.join(", ")}.`}{s.kev && " In CISA KEV: attackers are using this now."}</p>
      {s.whatToDo.length > 0 && <><h2>What to do</h2><ul>{s.whatToDo.map((w) => <li key={w}>{w}</li>)}</ul></>}
      {s.body && <div dangerouslySetInnerHTML={{ __html: s.body }} />}
      {[["Updates", s.updates], ["Corrections", s.corrections]].map(([title, items]) => (items as { date: string; note: string }[]).length > 0 && (
        <section key={title as string}><h2>{title as string}</h2><ul>{(items as { date: string; note: string }[]).map((u) => <li key={u.date + u.note}>{u.date}: {u.note}</li>)}</ul></section>
      ))}
      {deeper.length > 0 && <><h2>Go deeper</h2><ul>{deeper.map((d) => <li key={d.href}><Link prefetch={false} href={d.href}>{d.title}</Link></li>)}</ul></>}
      <h2>Sources</h2>
      <ul>{s.sources.map((x) => <li key={x.id}><a href={x.url} rel="noopener">{x.title}</a>, {x.publisher}, {x.published ?? `read on ${x.opened}`} <TierChip tier={x.tier} /></li>)}</ul>
      <p className="text-base text-muted">First seen {s.firstSeen.slice(0, 16).replace("T", " ")} UTC.</p>
    </article>
  );
}
