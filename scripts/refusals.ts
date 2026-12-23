/** Prints what a Claude step wanted to do and was not allowed to. Logs are public, so only the tool and its target are shown. */
import { existsSync, readFileSync } from "node:fs";

interface Refusal { tool_name?: string; tool_input?: { file_path?: string; url?: string; command?: string } }
interface Message { type?: string; is_error?: boolean; result?: string; permission_denials?: Refusal[] }
const [file = ""] = process.argv.slice(2);
const target = ({ file_path, url, command }: NonNullable<Refusal["tool_input"]>) => {
  if (url) return URL.canParse(url) ? new URL(url).hostname : "";
  return (file_path ?? command?.split(/\s+/).slice(0, 3).join(" ") ?? "").slice(0, 80);
};
// Only a help for whoever reads the log, so it never fails the job.
try {
  const last = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Message[]).findLast((m) => m.type === "result") : undefined;
  if (last?.is_error) console.log(`Claude stopped: ${(last.result ?? "no reason given").replace(/\s+/g, " ").slice(0, 200)}`);
  const refused = (last?.permission_denials ?? []).map((r) => `${r.tool_name ?? "?"} ${target(r.tool_input ?? {})}`.trim());
  console.log(refused.length ? `Not allowed: ${refused.join("; ")}` : "Nothing was refused.");
} catch {
  console.log("The session's log could not be read.");
}
