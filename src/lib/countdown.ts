export const THINKING_PERIOD_MS = 10 * 60 * 1000;

/** Derived from timestamps, so it stays right when a tab sleeps or timers are throttled. */
export function remainingSeconds(
  startedAt: number,
  now: number,
  durationMs: number = THINKING_PERIOD_MS,
): number {
  const left = Math.min(durationMs, Math.max(0, startedAt + durationMs - now));
  return Math.ceil(left / 1000);
}

/** Reads a stored start time. Garbage and times in the future are rejected. */
export function parseStartedAt(raw: string | null, now: number): number | null {
  if (raw === null || !/^\d{1,16}$/.test(raw)) return null;
  const startedAt = Number(raw);
  return startedAt > 0 && startedAt <= now ? startedAt : null;
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
