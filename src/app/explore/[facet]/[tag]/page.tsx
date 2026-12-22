import type { Metadata } from "next";
import Link from "next/link";
import { hubs } from "@/lib/hubs";
import { EMPTY } from "@/lib/pages";

export const dynamicParams = false;
export const generateStaticParams = () => (hubs.length ? hubs.map(({ facet, tag }) => ({ facet, tag })) : [{ facet: "role", tag: EMPTY }]);
type Props = { params: Promise<{ facet: string; tag: string }> };
const find = async ({ params }: Props) => { const { facet, tag } = await params; return hubs.find((h) => h.facet === facet && h.tag === tag); };
export async function generateMetadata(props: Props): Promise<Metadata> { return { title: (await find(props))?.title ?? "Explore" }; }

export default async function HubPage(props: Props) {
  const hub = await find(props);
  if (!hub) return <p>Nothing is tagged yet.</p>;
  return (
    <div className="prose">
      <p className="text-base"><Link href="/explore/">Explore</Link></p>
      <h1>{hub.title}</h1>
      {hub.groups.map((g) => <section key={g.title}><h2>{g.title}</h2><ul>{g.items.map((i) => <li key={i.href}><Link prefetch={false} href={i.href}>{i.title}</Link></li>)}</ul></section>)}
    </div>
  );
}
