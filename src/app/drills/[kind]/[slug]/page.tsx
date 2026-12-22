import type { Metadata } from "next";
import Link from "next/link";
import { AddToPractice } from "@/components/drills/AddToPractice";
import { ExplainBack } from "@/components/drills/ExplainBack";
import { Flashcards } from "@/components/drills/Flashcards";
import { Quiz } from "@/components/drills/Quiz";
import { Rewind } from "@/components/drills/Rewind";
import { Scenario } from "@/components/drills/Scenario";
import { allDrills, weeklyQuizzes } from "@/lib/drills";
import { EMPTY } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => {
  const all = [...allDrills, ...weeklyQuizzes].map(({ kind, slug }) => ({ kind: kind as string, slug }));
  return all.length ? all : [{ kind: "cases", slug: EMPTY }];
};
type Props = { params: Promise<{ kind: string; slug: string }> };
const find = async ({ params }: Props) => { const { kind, slug } = await params; return allDrills.find((d) => d.kind === kind && d.slug === slug); };
export async function generateMetadata(props: Props): Promise<Metadata> { const d = await find(props); const { kind, slug } = await props.params; return { title: d ? `Drills: ${d.title}` : kind === "digests" ? `Weekly quiz: ${slug}` : "Drills" }; }

export default async function DrillPage(props: Props) {
  const { kind, slug } = await props.params;
  const week = weeklyQuizzes.find((w) => w.kind === kind && w.slug === slug);
  if (week) return (
    <div className="mx-auto max-w-3xl space-y-6">
      <p className="text-base"><Link className="text-link underline" href={week.href}>Back to the digest</Link></p>
      <h1>Weekly quiz: {week.slug}</h1>
      <Quiz questions={week.questions} page={week.href} tags={week.tags} stories={week.titles} />
    </div>
  );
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
