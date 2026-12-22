import type { Metadata } from "next";
import Link from "next/link";
import { digests } from "#content";
import { EMPTY, stories } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => (digests.length ? digests.map(({ week }) => ({ week })) : [{ week: EMPTY }]);
type Props = { params: Promise<{ week: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: `Digest ${(await params).week}` }; }

export default async function DigestPage({ params }: Props) {
  const { week } = await params;
  const d = digests.find((x) => x.week === week);
  if (!d) return <p>No weekly digest is published yet.</p>;
  return (
    <article className="prose" data-pagefind-body>
      <h1>The week in five stories: {d.week}</h1>
      <ol>{d.stories.map((slug) => { const s = stories.find((x) => x.slug === slug); return s && <li key={slug}><Link href={`/wire/${slug}/`}>{s.title}</Link>. {s.whyItMatters}</li>; })}</ol>
      <h2>The trend</h2><p>{d.trend}</p>
      <p>{d.kevCount} new entries in CISA KEV this week.</p>
      <div dangerouslySetInnerHTML={{ __html: d.body }} />
      {d.questions && <p>Want to check what stuck? There is an <Link href={`/drills/digests/${d.week}/`}>optional five-question quiz on the week</Link>.</p>}
    </article>
  );
}
