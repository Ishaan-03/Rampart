import type { Metadata } from "next";
import Link from "next/link";
import { glossary } from "@/lib/content";
import { caseLink, cases, playbookLink, playbooks } from "@/lib/pages";

export const metadata: Metadata = { title: "Glossary" };

export default function Glossary() {
  const uses = (id: string) => [...cases.filter((c) => c.body.includes(`/glossary/#${id}`)).map(caseLink), ...playbooks.filter((p) => p.body.includes(`/glossary/#${id}`)).map(playbookLink)];
  return (
    <div className="prose" data-pagefind-body>
      <h1>Glossary</h1>
      {glossary.length ? [...glossary].sort((a, b) => a.term.localeCompare(b.term)).map((g) => (
        <section key={g.id} id={g.id} className="scroll-mt-6">
          <h2>{g.term}</h2>
          <p>{g.definition}</p>
          <p><strong>Think of it like this:</strong> {g.analogy}</p>
          {g.concept && <p><Link href={`/equivalents/#${g.concept}`}>AWS, Azure and GCP names</Link></p>}
          <p className="text-base text-muted">Checked against <a href={g.source.url}>{g.source.title}</a>.</p>
          {uses(g.id).length > 0 && <p>Used in: {uses(g.id).map((u, i) => <span key={u.href}>{i > 0 && ", "}<Link prefetch={false} href={u.href}>{u.title}</Link></span>)}</p>}
        </section>
      )) : <p>Not filled in yet.</p>}
    </div>
  );
}
