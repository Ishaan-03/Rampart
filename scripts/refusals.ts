/** Prints what a Claude step wanted to do and was not allowed to, and why. Logs are public, so no contents and no full commands. */
import { existsSync, readFileSync } from "node:fs";

interface Refusal { tool_name?: string; tool_use_id?: string; tool_input?: { file_path?: string; url?: string; command?: string } }
interface Block { type?: string; tool_use_id?: string; content?: string | { text?: string }[] }
interface Message { type?: string; is_error?: boolean; result?: string; permission_denials?: Refusal[]; message?: { content?: string | Block[] } }
const [file = ""] = process.argv.slice(2);
const line = (text: string, max: number) => text.replace(/\s+/g, " ").trim().slice(0, max);
const target = ({ file_path, url, command }: NonNullable<Refusal["tool_input"]>) => {
  if (url) return URL.canParse(url) ? new URL(url).hostname : "";
  return line(file_path?.replace(`${process.cwd()}/`, "") ?? command?.split(/\s+/).slice(0, 3).join(" ") ?? "", 140);
};
// Only a help for whoever reads the log, so it never fails the job.
try {
  const messages = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Message[]) : [];
  const last = messages.findLast((m) => m.type === "result");
  if (last?.is_error) console.log(`Claude stopped: ${line(last.result ?? "no reason given", 200)}`);
  const blocks = messages.flatMap((m) => (Array.isArray(m.message?.content) ? m.message.content : [])).filter((b) => b.type === "tool_result");
  const reason = (id?: string) => {
    const content = blocks.find((b) => b.tool_use_id === id)?.content;
    return line(typeof content === "string" ? content : (content ?? []).map((c) => c.text ?? "").join(" "), 220);
  };
  const refused = last?.permission_denials ?? [];
  if (!refused.length) console.log("Nothing was refused.");
  for (const r of refused) console.log(`Not allowed: ${r.tool_name ?? "?"} ${target(r.tool_input ?? {})} (${reason(r.tool_use_id) || "no reason given"})`);
} catch {
  console.log("The session's log could not be read.");
}
