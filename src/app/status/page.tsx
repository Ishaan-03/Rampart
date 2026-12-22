import type { Metadata } from "next";
import { Table } from "@/components/mdx";
import { label } from "@/lib/content";
import { cases, playbooks, stories } from "@/lib/pages";
import { feedHealth, kev, runs } from "@/lib/state";

export const metadata: Metadata = { title: "Status" };
const TRACKS = ["cloud-security", "devsecops", "iam", "cloud-platform"] as const;

export default function Status() {
  const last = [...new Map(runs.map((r) => [r.job, r])).values()];
  // Consulting playbooks also count towards cloud security (docs/SPEC.md, section 11).
  const inTrack = (roles: string[], t: string) => roles.includes(t) || (t === "cloud-security" && roles.includes("consulting"));
  return (
    <div className="prose">
      <h1>Status</h1>
      <h2>Last run of each job</h2>
      {last.length ? <Table aria-label="Last runs"><thead><tr><th>Job</th><th>Started (UTC)</th><th>Result</th><th>Items</th><th>Note</th></tr></thead>
        <tbody>{last.map((r) => <tr key={r.job}><td>{r.job}</td><td className="whitespace-nowrap">{r.start.slice(0, 16).replace("T", " ")}</td><td>{label(r.result)}</td><td>{r.items}</td><td>{r.reason ?? ""}</td></tr>)}</tbody></Table>
        : <p>No scheduled job has run yet.</p>}
      <h2>Feeds</h2>
      {Object.keys(feedHealth).length ? <Table aria-label="Feed health"><thead><tr><th>Feed</th><th>State</th><th>Last good fetch</th></tr></thead>
        <tbody>{Object.entries(feedHealth).map(([id, h]) => <tr key={id}><td>{id}</td><td>{h.failures ? `Failing (${h.failures}): ${h.lastError}` : "Working"}</td><td className="whitespace-nowrap">{h.lastOk?.slice(0, 10) ?? "never"}</td></tr>)}</tbody></Table>
        : <p>No feed has been fetched yet.</p>}
      <h2>Progress to 1 March 2027</h2>
      <p>The target is 10 playbooks and 10 linked case studies in each main track.</p>
      <Table aria-label="Progress by track"><thead><tr><th>Track</th><th>Playbooks</th><th>Case studies</th></tr></thead>
        <tbody>{TRACKS.map((t) => <tr key={t}><td>{label(t)}</td><td>{playbooks.filter((p) => inTrack(p.role, t)).length} of 10</td><td>{cases.filter((c) => inTrack(c.role, t)).length} of 10</td></tr>)}</tbody></Table>
      <p>{stories.length} Wire {stories.length === 1 ? "story" : "stories"} published. KEV list version: {kev.version || "not fetched yet"}.</p>
      <h2>Open issues</h2>
      <p>Jobs that need attention open an issue in the GitHub repository.</p>
    </div>
  );
}
