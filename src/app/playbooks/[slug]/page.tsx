import type { Metadata } from "next";
import { Mdx } from "@/components/mdx";
import { ReadingPage } from "@/components/ReadingPage";
import { detours, label } from "@/lib/content";
import { caseLink, cases, params, playbookLink, playbooks } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => params(playbooks);
type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return playbooks.find((p) => p.slug === slug); };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await find(props);
  return p ? { title: p.title, description: p.summary } : { title: "Field Manual" };
}

export default async function PlaybookPage(props: Props) {
  const p = await find(props);
  if (!p) return <p>No playbook is published yet.</p>;
  const sideways = detours.filter((d) => p.detours.includes(d.id));
  return (
    <ReadingPage
      kind="playbooks" page={p} eyebrow={`Playbook ${p.code} · ${label(p.difficulty)}`}
      meta={<>Time box: {p.timeBox}. {p.risk === "read-only" ? "Read-only." : "Changes production."}</>}
      related={{ title: "Why this matters", items: cases.filter((c) => p.cases.includes(c.slug)).map(caseLink) }}
      mentions={[...cases.filter((c) => c.playbooks.includes(p.slug)).map(caseLink), ...playbooks.filter((x) => x.slug !== p.slug && x.body.includes(`/playbooks/${p.slug}/`)).map(playbookLink)]}
    >
      <Mdx code={p.body} kind="playbooks" slug={p.slug} />
      {sideways.length > 0 && (
        <>
          <h2 id="when-it-goes-sideways">When it goes sideways</h2>
          {sideways.map((d) => (
            <details key={d.id} className="rounded-lg border border-line bg-surface px-4 py-1">
              <summary className="tap w-full cursor-pointer font-semibold text-link">{d.title}</summary>
              <div className="space-y-2 pb-4"><p><strong>When:</strong> {d.trigger}</p><p><strong>Do:</strong> {d.do}</p><p><strong>Do not:</strong> {d.dont}</p><p><strong>Tell:</strong> {d.tell}</p></div>
            </details>
          ))}
        </>
      )}
    </ReadingPage>
  );
}
