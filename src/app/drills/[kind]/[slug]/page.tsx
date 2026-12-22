import type { Metadata } from "next";
import Link from "next/link";
import { AddToPractice } from "@/components/drills/AddToPractice";
import { ExplainBack } from "@/components/drills/ExplainBack";
import { Flashcards } from "@/components/drills/Flashcards";
import { Quiz } from "@/components/drills/Quiz";
import { Rewind } from "@/components/drills/Rewind";
import { Scenario } from "@/components/drills/Scenario";
import { allDrills } from "@/lib/drills";
import { EMPTY } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => (allDrills.length ? allDrills.map(({ kind, slug }) => ({ kind, slug })) : [{ kind: "cases", slug: EMPTY }]);
type Props = { params: Promise<{ kind: string; slug: string }> };
const find = async ({ params }: Props) => { const { kind, slug } = await params; return allDrills.find((d) => d.kind === kind && d.slug === slug); };
export async function generateMetadata(props: Props): Promise<Metadata> { const d = await find(props); return { title: d ? `Drills: ${d.title}` : "Drills" }; }

export default async function DrillPage(props: Props) {
  const d = await find(props);
  if (!d) return <p>No drills are published yet.</p>;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <p className="text-base"><Link className="text-link underline" href={d.href}>Back to the page</Link></p>
      <h1>Drills: {d.title}</h1>
      <AddToPractice page={d.href} />
      {d.rewind.length > 0 && <Rewind situations={d.rewind} />}
      {d.graph && <Scenario graph={d.graph} />}
      {d.questions.length > 0 && <Quiz questions={d.questions} page={d.href} tags={d.tags} />}
      {d.cards.length > 0 && <Flashcards decks={[{ page: d.href, title: d.title, cards: d.cards }]} />}
      <ExplainBack title={d.title} {...d.explainBack} interview={d.interview} />
    </div>
  );
}
