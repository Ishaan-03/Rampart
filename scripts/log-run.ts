/** Adds one line to the run log for a job that has no script of its own: log-run.ts <job> <started-at> <result> <items> [reason] */
import { logRun, type RunLine } from "./lib/state";

const [job = "", start = "", result, items, reason] = process.argv.slice(2);
if (!job || !Date.parse(start)) throw new Error("Usage: log-run.ts <job> <started-at> <result> <items> [reason]");
logRun({ job, start, seconds: Math.round((Date.now() - Date.parse(start)) / 1000), result: result as RunLine["result"], items: Number(items), ...(reason && { reason }) });
