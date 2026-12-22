import type { Metadata } from "next";
import Link from "next/link";
import attackData from "../../../data/attack/techniques.json";
import { attackUrl } from "@/lib/content";
import { hubs, type Facet } from "@/lib/hubs";

export const metadata: Metadata = { title: "Explore" };
const GROUPS: [Facet, string][] = [["role", "Roles"], ["theme", "Themes"], ["concept", "Ideas"], ["defend", "D3FEND countermeasures"]];

export default function Explore() {
  const cloud = attackData.techniques.filter((t) => t.cloud);
  const covered = new Set(hubs.filter((h) => h.facet === "attack").map((h) => h.id));
  const tactics = [...new Set(cloud.flatMap((t) => t.tactics))].sort();
  return (
    <div className="prose max-w-none">
      <h1>Explore</h1>
      {GROUPS.map(([facet, title]) => {
        const items = hubs.filter((h) => h.facet === facet);
        return <section key={facet}><h2>{title}</h2>{items.length ? <ul className="flex list-none flex-wrap gap-x-5 pl-0">{items.map((h) => <li key={h.tag} className="mt-0!"><Link prefetch={false} className="tap" href={`/explore/${facet}/${h.tag}/`}>{h.title}</Link></li>)}</ul> : <p>Nothing tagged yet.</p>}</section>;
      })}
      <h2>ATT&amp;CK coverage for cloud</h2>
      <p>{[...covered].filter((id) => cloud.some((t) => t.id === id)).length} of {cloud.length} cloud techniques have content. The rest are gaps, and gaps move up the writing queue. Based on MITRE ATT&amp;CK {attackData.version}.</p>
      {tactics.map((tactic) => {
        const all = cloud.filter((t) => t.tactics.includes(tactic));
        const n = all.filter((t) => covered.has(t.id)).length;
        return (
          <details key={tactic} className="rounded-lg border border-line bg-surface px-4">
            <summary className="tap w-full cursor-pointer"><strong>{tactic}</strong>&nbsp;· {n} of {all.length}</summary>
            <ul className="pb-4 text-base">{all.map((t) => <li key={t.id}>{covered.has(t.id) ? <Link prefetch={false} href={`/explore/attack/${t.id.toLowerCase()}/`}>✓ {t.id} {t.name}</Link> : <><span className="text-muted">Gap: </span><a href={attackUrl(t.id)}>{t.id} {t.name}</a></>}</li>)}</ul>
          </details>
        );
      })}
    </div>
  );
}
