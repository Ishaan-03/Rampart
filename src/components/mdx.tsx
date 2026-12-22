import Link from "next/link";
import * as runtime from "react/jsx-runtime";
import { conceptById, type CloudName } from "@/lib/content";
import { Confidence, Outcome } from "./Badges";
import { CopyButton } from "./CopyButton";
import { Diagram } from "./Diagram";

type Children = { children?: React.ReactNode };

export function Simple({ children }: Children) {
  return (
    <div className="rounded-lg border-l-4 border-accent bg-surface p-4">
      <p className="text-sm font-semibold text-accent">Simple first</p>
      <div className="mt-1 space-y-2">{children}</div>
    </div>
  );
}

export function GoDeeper({ title = "Go deeper", children }: Children & { title?: string }) {
  return (
    <details className="rounded-lg border border-line bg-surface px-4 py-1">
      <summary className="tap w-full cursor-pointer font-semibold text-link">{title}</summary>
      <div className="space-y-3 pb-4">{children}</div>
    </details>
  );
}

export function Cite({ ids }: { ids: string }) {
  return (
    <span className="whitespace-nowrap text-[0.8em]">
      {ids.split(/,\s*/).map((id) => (
        <a key={id} href={`#source-${id}`} aria-label={`Source ${id.slice(1)}`} className="px-0.5">[{id.slice(1)}]</a>
      ))}
    </span>
  );
}

const text = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node)
    : Array.isArray(node) ? node.map(text).join("")
      : node && typeof node === "object" && "props" in node ? text((node.props as Children).children) : "";

/** A log line, policy or query, with a caption that says where it lives. */
export function Evidence({ caption, children }: Children & { caption: string }) {
  return (
    <figure className="rounded-lg border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-line px-4 py-1 text-base text-muted">
        {caption}
        <CopyButton text={text(children).trim()} />
      </figcaption>
      <div className="[&_pre]:border-0">{children}</div>
    </figure>
  );
}

export function Step({ id, title, time, changesState, children }: Children & { id: string; title: string; time?: string; changesState?: boolean }) {
  return (
    <section id={`step-${id}`} className="rounded-lg border border-line p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-base text-muted">
        {time}
        {changesState ? <span className="ml-2 font-semibold text-reported">⚠ Changes state</span> : <span className="ml-2">Read-only</span>}
      </p>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

/** Wraps a Markdown list of dated rows and draws it as a line with dots. It stays a plain list for screen readers. */
export function Timeline({ children }: Children) {
  return <div className="timeline">{children}</div>;
}

export function Rollback({ children }: Children) {
  return <div className="border-l-4 border-reported pl-4"><p className="font-semibold">Rollback</p>{children}</div>;
}

const Names = ({ items }: { items: CloudName[] }) =>
  items.map((c, i) => <span key={c.url}>{i > 0 && ", "}<a href={c.url}>{c.name}</a></span>);

export function Equivalents({ concept }: { concept: string }) {
  const c = conceptById.get(concept);
  if (!c) throw new Error(`Unknown concept "${concept}" in <Equivalents>`);
  return (
    <div>
      <Table aria-label={`${c.name} in each cloud`}>
        <thead><tr><th>Idea</th><th>AWS</th><th>Azure</th><th>GCP</th></tr></thead>
        <tbody><tr><td>{c.name}</td><td><Names items={c.aws} /></td><td><Names items={c.azure} /></td><td><Names items={c.gcp} /></td></tr></tbody>
      </Table>
      {c.watchOut && <p className="mt-2 text-base"><strong>Watch out:</strong> {c.watchOut}</p>}
    </div>
  );
}

const A = ({ href = "", ...rest }: React.ComponentProps<"a">) =>
  href.startsWith("/") ? <Link href={href} prefetch={false} {...rest} /> : <a href={href} {...rest} />;

/** Wide code and tables scroll sideways, so keyboard users must be able to focus them. */
const Pre = (props: React.ComponentProps<"pre">) => <pre tabIndex={0} {...props} />;
export const Table = (props: React.ComponentProps<"table">) => (
  <div className="table-scroll" role="region" aria-label="Table" tabIndex={0}><table {...props} /></div>
);

/** A checklist is for paper and copies. A disabled form field would only confuse a screen reader. */
const Box = ({ checked }: React.ComponentProps<"input">) => <span aria-hidden="true">{checked ? "☑" : "☐"} </span>;

/** Velite compiles MDX to a function body at build time. This runs it on the server, never in the browser. */
export function Mdx({ code, kind, slug }: { code: string; kind: "cases" | "playbooks"; slug: string }) {
  const Content = new Function(code)({ ...runtime }).default as React.ComponentType<{ components: Record<string, unknown> }>;
  const PageDiagram = (p: Omit<React.ComponentProps<typeof Diagram>, "kind" | "slug">) => <Diagram kind={kind} slug={slug} {...p} />;
  return <Content components={{ a: A, input: Box, pre: Pre, table: Table, Simple, GoDeeper, Cite, Evidence, Step, Rollback, Timeline, Equivalents, Confidence, Outcome, Diagram: PageDiagram }} />;
}
