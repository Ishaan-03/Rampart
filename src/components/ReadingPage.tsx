import Link from "next/link";
import { attackById, attackUrl, conceptById, defendById, label, minutes } from "@/lib/content";
import { TierChip } from "./Badges";
import { ReadingTools } from "./ReadingTools";

interface Source { id: string; title: string; url: string; publisher: string; tier: "T1" | "T2" | "T3" | "primary-doc"; published?: string; opened?: string; supports: string[] }
interface TocEntry { title: string; url: string }
export interface Reading {
  slug: string; title: string; summary: string; lastVerified: string;
  role: string[]; theme: string[]; concept: string[]; attack: string[]; defend: string[];
  sources: Source[]; corrections: { date: string; note: string }[];
  toc: TocEntry[]; metadata: { wordCount: number };
}
export interface Related { href: string; title: string }

const Toc = ({ entries }: { entries: TocEntry[] }) => (
  <ul className="space-y-1 text-base">
    {entries.map((t) => <li key={t.url}><a href={t.url} className="block py-1 text-muted hover:text-text">{t.title}</a></li>)}
    <li><a href="#sources" className="block py-1 text-muted hover:text-text">Sources</a></li>
  </ul>
);

const TagList = ({ title, items }: { title: string; items: { id: string; name: string; href: string }[] }) =>
  items.length ? (
    <div>
      <h3 className="text-base text-muted">{title}</h3>
      <ul className="mt-1 flex flex-wrap gap-2 text-base">
        {items.map((i) => <li key={i.id}><Link prefetch={false} href={i.href} className="inline-block rounded border border-line bg-surface px-2 py-1 text-link">{i.name}</Link></li>)}
      </ul>
    </div>
  ) : null;

export function ReadingPage(props: { page: Reading; kind: "cases" | "playbooks"; eyebrow: string; meta: React.ReactNode; related: { title: string; items: Related[] }; mentions: Related[]; children: React.ReactNode }) {
  const { page, kind, eyebrow, meta, related, mentions, children } = props;
  const shown = new Set(related.items.map((i) => i.href));
  const hub = (facet: string, id: string) => `/explore/${facet}/${id.toLowerCase()}/`;
  return (
    <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[13rem_minmax(0,1fr)_16rem]">
      <ReadingTools href={`/${kind}/${page.slug}/`} title={page.title} />
      <nav aria-label="On this page" className="no-print hidden lg:col-start-1 lg:row-start-2 lg:block">
        <div className="sticky top-6 max-h-[90vh] overflow-y-auto"><p className="mb-2 font-semibold">On this page</p><Toc entries={page.toc} /></div>
      </nav>
      <article className="prose mx-auto w-full lg:col-start-2 lg:row-start-2" data-pagefind-body data-reading>
        <p className="text-base text-muted">{eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.summary}</p>
        <div className="text-base text-muted">{meta} About {minutes(page.metadata.wordCount)} minutes. Last verified {page.lastVerified}.</div>
        {children}
        <p className="no-print"><Link prefetch={false} href={`/drills/${kind}/${page.slug}/`}>Practise this page (optional)</Link></p>
        <h2 id="sources">Sources</h2>
        <ol className="list-none pl-0">
          {page.sources.map((s) => (
            <li key={s.id} id={`source-${s.id}`} className="scroll-mt-6">
              [{s.id.slice(1)}] <a href={s.url} rel="noopener">{s.title}</a>, {s.publisher}, {s.published ?? `read on ${s.opened}`} <TierChip tier={s.tier} />
              <span className="block text-base text-muted">Used for: {s.supports.join(", ")}.</span>
            </li>
          ))}
        </ol>
        {page.corrections.length > 0 && (
          <><h3>Corrections</h3><ul>{page.corrections.map((c) => <li key={c.date + c.note}>{c.date}: {c.note}</li>)}</ul></>
        )}
      </article>
      <aside aria-label="Tags and related pages" className="no-print mt-12 space-y-6 lg:col-start-2 lg:row-start-3 xl:col-start-3 xl:row-start-2 xl:mt-0">
        {[related, { title: "Mentioned in", items: mentions.filter((m) => !shown.has(m.href)) }].map((r) => r.items.length > 0 && (
          <div key={r.title}>
            <h2 className="text-lg">{r.title}</h2>
            <ul className="mt-1 text-base">{r.items.map((i) => <li key={i.href}><Link prefetch={false} href={i.href} className="block py-1 text-link">{i.title}</Link></li>)}</ul>
          </div>
        ))}
        <TagList title="Roles" items={page.role.map((id) => ({ id, name: label(id), href: hub("role", id) }))} />
        <TagList title="Themes" items={page.theme.map((id) => ({ id, name: label(id), href: hub("theme", id) }))} />
        <TagList title="Ideas" items={page.concept.map((id) => ({ id, name: conceptById.get(id)?.name ?? label(id), href: hub("concept", id) }))} />
        <TagList title="D3FEND" items={page.defend.map((id) => ({ id, name: `${id} ${defendById.get(id)?.name ?? ""}`, href: hub("defend", id) }))} />
        {page.attack.length > 0 && (
          <div><h3 className="text-base text-muted">ATT&amp;CK</h3>
            <ul className="mt-1 text-base">{page.attack.map((id) => <li key={id}><a className="block py-1 text-link" href={attackUrl(id)}>{id} {attackById.get(id)?.name}</a></li>)}</ul>
          </div>
        )}
      </aside>
      <details className="no-print fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface px-4 lg:hidden">
        <summary className="tap w-full cursor-pointer font-semibold">On this page</summary>
        <div className="max-h-[60vh] overflow-y-auto pb-4"><Toc entries={page.toc} /></div>
      </details>
    </div>
  );
}
