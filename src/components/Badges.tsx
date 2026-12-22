const CONFIDENCE = {
  confirmed: { label: "Confirmed", color: "text-confirmed", icon: <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-1 9.6L4.2 7.8l1.1-1.1L7 8.4l3.7-3.7 1.1 1.1Z" fillRule="evenodd" /> },
  reported: { label: "Reported", color: "text-reported", icon: <><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 2a6 6 0 0 1 0 12Z" /></> },
  disputed: { label: "Disputed", color: "text-failed", icon: <path d="M8 1 15.5 15H.5Zm-.9 5v4.5h1.8V6Zm0 5.6v1.8h1.8v-1.8Z" fillRule="evenodd" /> },
  inferred: { label: "Inferred", color: "text-inferred", icon: <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2.3" /> },
} as const;

/** Shape, word and colour together, never colour alone. */
export function Confidence({ level, text }: { level: keyof typeof CONFIDENCE; text?: string }) {
  const c = CONFIDENCE[level];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[0.9em] font-semibold ${c.color}`}>
      <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">{c.icon}</svg>
      {text ?? c.label}
    </span>
  );
}

const TIERS = { T1: "T1 Official", T2: "T2 Press", T3: "T3 Research", "primary-doc": "Primary document" } as const;
export function TierChip({ tier }: { tier: keyof typeof TIERS }) {
  return <span className="whitespace-nowrap rounded border border-line bg-surface-2 px-1.5 py-0.5 text-sm">{TIERS[tier]}</span>;
}

const OUTCOMES = {
  held: ["✓", "Held", "text-confirmed"], failed: ["✕", "Failed", "text-failed"], absent: ["○", "Absent", "text-failed"],
  bypassed: ["↷", "Bypassed", "text-reported"], "not-monitored": ["◌", "Not monitored", "text-reported"],
} as const;
export function Outcome({ value }: { value: keyof typeof OUTCOMES }) {
  const [mark, word, color] = OUTCOMES[value];
  return <span className={`whitespace-nowrap font-semibold ${color}`}><span aria-hidden="true">{mark} </span>{word}</span>;
}
