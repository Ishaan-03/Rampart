import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const file = (name: string) => path.join(process.cwd(), "automation/state", name);
const json = <T>(name: string, fallback: T): T => (existsSync(file(name)) ? (JSON.parse(readFileSync(file(name), "utf8")) as T) : fallback);

export interface Kev { cve: string; vendor: string; product: string; name: string; added: string; due: string; inStack: boolean }
export const kev = json<{ version: string; recent: Kev[] }>("kev.json", { version: "", recent: [] });
export const feedHealth = json<Record<string, { failures: number; lastOk?: string; lastError?: string }>>("feed-health.json", {});
export interface Run { job: string; start: string; seconds: number; result: string; items: number; reason?: string }
export const runs: Run[] = existsSync(file("run-log.jsonl"))
  ? readFileSync(file("run-log.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Run)
  : [];
