import type { Metadata } from "next";
import { Browse } from "@/components/Browse";
import { playbooks } from "@/lib/pages";

export const metadata: Metadata = { title: "Field Manual" };

export default function Index() {
  return (
    <>
      <h1>Field Manual</h1>
      <p className="mt-2 text-muted">How to do real job tasks, step by step.</p>
      <Browse base="/playbooks/" items={playbooks.map(toItem)} />
    </>
  );
}

const toItem = (p: (typeof playbooks)[number]) => ({
  slug: p.slug, title: `${p.code}: ${p.title}`, summary: p.summary, note: `${p.timeBox} · ${p.difficulty === "intern-ready" ? "Intern-ready" : "Needs support"}`,
  facets: { Role: p.role, Theme: p.theme, Difficulty: [p.difficulty], Risk: [p.risk] },
});
