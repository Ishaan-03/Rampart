/** Fails if a Claude step touched anything outside its folders. Usage: tsx scripts/path-guard.ts wire|content|review */
import { execFileSync } from "node:child_process";
import { FENCES, outsideFence } from "./lib/wire";

const fence = process.argv[2] as keyof typeof FENCES;
if (!(fence in FENCES)) throw new Error(`Unknown fence "${fence}"`);
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" });
// -z keeps odd file names intact. A rename lists the old path as its own entry.
const entries = git("status", "--porcelain", "-z", "--untracked-files=all", "--no-renames").split("\0").filter(Boolean);
const bad = outsideFence(entries.map((e) => e.slice(3)), fence);
const links = git("ls-files", "-s", "-o", "--exclude-standard").split("\n").filter((l) => l.startsWith("120000"));
if (bad.length || links.length) {
  console.error(`Path guard (${fence}) blocked:\n${[...bad, ...links].join("\n")}`);
  process.exit(1);
}
console.log(`Path guard (${fence}): ${entries.length} changed file(s), all inside the fence.`);
