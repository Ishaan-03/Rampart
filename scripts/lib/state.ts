import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const DIR = "automation/state";
export const readState = <T>(name: string, fallback: T): T => {
  const file = path.join(DIR, name);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : fallback;
};
export function writeState(name: string, value: unknown) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(path.join(DIR, name), JSON.stringify(value, null, 1) + "\n");
}
export interface RunLine { job: string; start: string; seconds: number; result: "ok" | "degraded" | "failed"; items: number; reason?: string }
export function logRun(line: RunLine) {
  mkdirSync(DIR, { recursive: true });
  appendFileSync(path.join(DIR, "run-log.jsonl"), JSON.stringify(line) + "\n");
}
