"use client";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" onClick={copy} className="no-print tap rounded-md border border-line bg-surface px-3 text-sm text-link">
      <span aria-live="polite">{{ idle: "Copy", done: "Copied", failed: "Copy failed" }[state]}</span>
    </button>
  );
}
