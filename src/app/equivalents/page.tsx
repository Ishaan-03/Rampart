import type { Metadata } from "next";
import { Table } from "@/components/mdx";
import { concepts, type CloudName } from "@/lib/content";

export const metadata: Metadata = { title: "Cloud equivalents" };
const Names = ({ items }: { items: CloudName[] }) => items.length === 0 ? <span className="text-muted">Not checked yet</span> : items.map((c, i) => <span key={c.url + c.name}>{i > 0 && ", "}<a href={c.url}>{c.name}</a></span>);

export default function Equivalents() {
  return (
    <div className="prose max-w-none">
      <h1>AWS, Azure and GCP equivalents</h1>
      <p>The same idea has a different name in each cloud. Each name links to its official page.</p>
      {concepts.length ? (
        <Table aria-label="Cloud equivalents">
          <thead><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>GCP</th><th>Watch out</th></tr></thead>
          <tbody>{concepts.map((c) => <tr key={c.id} id={c.id}><td><strong>{c.name}</strong><br />{c.plain}</td><td><Names items={c.aws} /></td><td><Names items={c.azure} /></td><td><Names items={c.gcp} /></td><td>{c.watchOut}</td></tr>)}</tbody>
        </Table>
      ) : <p>Not filled in yet.</p>}
    </div>
  );
}
