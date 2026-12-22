import { readFileSync } from "node:fs";
import path from "node:path";

const THEMES = ["light", "dark", "night"] as const;

/** Inlines all three theme versions. CSS shows the one that matches the page, so no JavaScript is needed. */
export function Diagram(props: { kind: "cases" | "playbooks"; slug: string; name: string; title: string; inferred?: boolean; children?: React.ReactNode }) {
  const { kind, slug, name, title, inferred, children } = props;
  const root = path.join(process.cwd(), process.env.RAMPART_DIAGRAMS ?? "public/diagrams", kind, slug);
  return (
    <figure className="blueprint my-6 rounded-lg border border-line p-4">
      <div className="diagram overflow-x-auto" role="img" aria-label={title} tabIndex={0}>
        {THEMES.map((t) => (
          <div key={t} data-for={t} aria-hidden="true" dangerouslySetInnerHTML={{ __html: readFileSync(path.join(root, `${name}.${t}.svg`), "utf8") }} />
        ))}
      </div>
      <figcaption className="mt-3 text-base text-muted">
        {title}
        {inferred && ". Dashed parts are inferred by Rampart, not confirmed by a source."}
      </figcaption>
      {children && (
        <details className="mt-2 text-base">
          <summary className="tap cursor-pointer text-link">Diagram as text</summary>
          <div className="mt-2">{children}</div>
        </details>
      )}
    </figure>
  );
}
