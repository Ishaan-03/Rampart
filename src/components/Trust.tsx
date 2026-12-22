import { Confidence } from "./Badges";

export function Trust({ value }: { value: "official" | "reported" | "research" | "disputed" | "summary-pending" }) {
  if (value === "reported" || value === "disputed") return <Confidence level={value} />;
  const text = { official: "Official", research: "Research", "summary-pending": "Summary pending" }[value];
  return <span className={`whitespace-nowrap text-[0.9em] font-semibold ${value === "official" ? "text-confirmed" : value === "research" ? "text-accent" : "text-muted"}`}>{value === "official" ? "✓ " : value === "research" ? "◇ " : "… "}{text}</span>;
}
