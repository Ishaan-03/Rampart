export const BUTTON = "tap justify-center rounded-md border border-line bg-surface px-4 text-link hover:bg-surface-2 disabled:opacity-50";

export function Drill({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <section data-drill={id} aria-labelledby={`${id}-title`} className="rounded-lg border border-line bg-surface p-5">
      <h2 id={`${id}-title`} className="text-xl">{title}</h2>
      <p className="mt-1 text-base text-muted">{intro}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

/** Announced to screen readers when it changes. Says right or wrong in words, not only in colour. */
export function Feedback({ right, children }: { right?: boolean; children?: React.ReactNode }) {
  return (
    <div aria-live="polite">
      {right !== undefined && (
        <p className={`border-l-4 pl-4 ${right ? "border-confirmed" : "border-failed"}`}><strong>{right ? "Right. " : "Not quite. "}</strong>{children}</p>
      )}
    </div>
  );
}
