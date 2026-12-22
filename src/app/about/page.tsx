import type { Metadata } from "next";
import { Confidence, TierChip } from "@/components/Badges";
import { cases, playbooks, stories } from "@/lib/pages";

export const metadata: Metadata = { title: "About" };

export default function About() {
  const log = [...cases, ...playbooks, ...stories].flatMap((p) => p.corrections.map((c) => ({ ...c, title: p.title }))).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="prose">
      <h1>About Rampart</h1>
      <p>Rampart studies real breaches from the defender&apos;s side, follows security news from named sources, and explains how to do real job tasks step by step. It covers defence only: no exploit code and no attack instructions.</p>
      <h2>How pages are written</h2>
      <p>Claude, an AI model, researches and writes the pages. Automatic checks block a page with missing sources or invalid technique IDs, and a second Claude session reviews case studies and playbooks against their sources. No person checks every page before it goes live, so follow the source links before you rely on a detail.</p>
      <h2>Source policy</h2>
      <ul>
        <li><TierChip tier="T1" /> Governments, regulators and a company&apos;s own statements. These can publish alone.</li>
        <li><TierChip tier="T2" /> Named news outlets. Two independent outlets, or one plus an official source, must agree.</li>
        <li><TierChip tier="T3" /> Security research teams, for their own findings.</li>
      </ul>
      <p>Social media, forums and leak sites are never a source.</p>
      <h2>Confidence labels</h2>
      <ul>
        <li><Confidence level="confirmed" /> An official or primary source says so.</li>
        <li><Confidence level="reported" /> Independent press reports agree.</li>
        <li><Confidence level="disputed" /> Sources conflict, or the company denies it. Both sides are shown.</li>
        <li><Confidence level="inferred" /> Rampart&apos;s reconstruction, not a sourced fact.</li>
      </ul>
      <h2 id="corrections">Corrections log</h2>
      {log.length ? <ul>{log.map((c) => <li key={c.date + c.title + c.note}>{c.date}, {c.title}: {c.note}</li>)}</ul> : <p>No corrections so far.</p>}
      <h2>Your data</h2>
      <p>No analytics, no cookies and no account. Practice data stays in your browser.</p>
    </div>
  );
}
