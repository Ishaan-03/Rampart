export interface Job { started_at: string | null; completed_at: string | null }
export interface Usage { month: string; minutes: number; projected: number; switched: boolean }
export const LIMIT = 1600;

/** GitHub bills each job on its own, rounded up to the next full minute. */
export const billed = (jobs: Job[]) =>
  jobs.reduce((sum, j) => (j.started_at && j.completed_at ? sum + Math.max(1, Math.ceil((Date.parse(j.completed_at) - Date.parse(j.started_at)) / 60_000)) : sum), 0);

export function project(minutes: number, now: Date) {
  const days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  const elapsed = now.getUTCDate() - 1 + now.getUTCHours() / 24;
  // The first two days say too little about the month to act on.
  return elapsed < 2 ? minutes : Math.round((minutes / elapsed) * days);
}

/** Switches the Claude steps off when the month is on course to pass the limit, and back on in a new month. A mode the owner chose stays. */
export function decide(mode: string, last: Usage | null, now: Usage, isPublic: boolean): { mode: string; switched: boolean } {
  const switchedBefore = last?.switched ?? false;
  if (!isPublic && mode === "actions" && now.projected > LIMIT) return { mode: "cloud", switched: true };
  if (mode === "cloud" && switchedBefore && (isPublic || (last?.month !== now.month && now.projected <= LIMIT))) return { mode: "actions", switched: false };
  return { mode, switched: mode === "cloud" && switchedBefore };
}
