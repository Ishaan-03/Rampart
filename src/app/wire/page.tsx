import type { Metadata } from "next";
import Link from "next/link";
import { digests } from "#content";
import { Browse } from "@/components/Browse";
import { Table } from "@/components/mdx";
import { label } from "@/lib/content";
import { stories } from "@/lib/pages";
import { kev } from "@/lib/state";

export const metadata: Metadata = { title: "Wire" };

export default function Wire() {
  return (
    <>
      <h1>Wire</h1>
      <p className="mt-2 text-muted">Security news from named sources only. Every item carries a trust label.</p>
      {digests.length > 0 && <p className="mt-2">Short on time? Read a weekly digest: {[...digests].sort((a, b) => b.week.localeCompare(a.week)).slice(0, 4).map((d, i) => <span key={d.week}>{i > 0 && ", "}<Link className="text-link underline" prefetch={false} href={`/wire/digests/${d.week}/`}>{d.week}</Link></span>)}.</p>}
      <Browse base="/wire/" items={stories.map((s) => ({ slug: s.slug, title: s.title, summary: s.summary, note: `${s.published.slice(0, 10)} · ${label(s.trust)}`, facets: { Trust: [s.trust], Role: s.role, Theme: s.theme } }))} />
      <section aria-labelledby="kev" className="prose mt-12">
        <h2 id="kev">New in KEV</h2>
        <p>Flaws that CISA added in the last 14 days to its list of vulnerabilities attackers are using now.</p>
        {kev.recent.length ? (
          <Table aria-label="New in KEV">
            <thead><tr><th>CVE</th><th>Product</th><th>Added</th><th>Due date (US agencies)</th></tr></thead>
            <tbody>{kev.recent.map((v) => <tr key={v.cve}><td className="whitespace-nowrap">{v.cve}</td><td>{v.vendor} {v.product}{v.inStack && <strong> (in your stack)</strong>}</td><td className="whitespace-nowrap">{v.added}</td><td className="whitespace-nowrap">{v.due}</td></tr>)}</tbody>
          </Table>
        ) : <p>No data yet.</p>}
        {kev.version && <p className="text-base text-muted">Source: <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog">CISA KEV catalog</a>, version {kev.version}.</p>}
      </section>
    </>
  );
}
