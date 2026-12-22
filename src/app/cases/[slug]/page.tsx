import type { Metadata } from "next";
import { Confidence, Outcome } from "@/components/Badges";
import { Mdx, Table } from "@/components/mdx";
import { ReadingPage } from "@/components/ReadingPage";
import { label } from "@/lib/content";
import { caseLink, cases, params, playbookLink, playbooks } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => params(cases);
type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return cases.find((c) => c.slug === slug); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const c = await find(props);
  return c ? { title: c.title, description: c.summary } : { title: "Casebook" };
}

const LEVEL = { confirmed: "confirmed", "mostly-confirmed": "confirmed", "partly-inferred": "inferred" } as const;

export default async function CasePage(props: Props) {
  const c = await find(props);
  if (!c) return <p>No case study is published yet.</p>;
  return (
    <ReadingPage
      kind="cases" page={c} eyebrow={`Case study · ${c.org} · ${label(c.sector)}`}
      meta={<><Confidence level={LEVEL[c.confidence]} text={label(c.confidence)} />. Disclosed {c.incident.disclosed}.</>}
      related={{ title: "The playbooks that would have stopped this", items: playbooks.filter((p) => c.playbooks.includes(p.slug)).map(playbookLink) }}
      mentions={[...playbooks.filter((p) => p.cases.includes(c.slug)).map(playbookLink), ...cases.filter((x) => x.slug !== c.slug && x.body.includes(`/cases/${c.slug}/`)).map(caseLink)]}
    >
      <Table>
        <caption className="pb-2 text-left font-semibold">Layers of defence, at a glance</caption>
        <thead><tr><th>Layer</th><th>Outcome</th><th>Why</th></tr></thead>
        <tbody>{c.layers.map((l) => (
          <tr key={l.layer}><td>{label(l.layer)}</td><td><Outcome value={l.outcome} /></td>
            <td>{l.why} {l.sources.map((id) => <a key={id} href={`#source-${id}`} aria-label={`Source ${id.slice(1)}`}>[{id.slice(1)}]</a>)}</td></tr>
        ))}</tbody>
      </Table>
      <Mdx code={c.body} kind="cases" slug={c.slug} />
    </ReadingPage>
  );
}
