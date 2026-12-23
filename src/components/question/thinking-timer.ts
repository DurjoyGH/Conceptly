"use client";

import { useCallback, useSyncExternalStore } from "react";
import { parseStartedAt, remainingSeconds, THINKING_PERIOD_MS } from "@/lib/countdown";

const keyFor = (slug: string) => `conceptly:started:${slug}`;

/** Start times for this page load. Also covers browsers that block storage. */
const startTimes = new Map<string, number>();

function readStoredStart(slug: string, now: number): number | null {
  try {
    return parseStartedAt(localStorage.getItem(keyFor(slug)), now);
  } catch {
    return null;
  }
}

/** Returns when this problem was first opened, recording it on the first call. */
function startTimeOf(slug: string): number {
  const now = Date.now();
  const known = startTimes.get(slug) ?? readStoredStart(slug, now);
  const startedAt = known !== null && known <= now ? known : now;
  if (startTimes.get(slug) !== startedAt) {
    startTimes.set(slug, startedAt);
    try {
      localStorage.setItem(keyFor(slug), String(startedAt));
    } catch {
      // The in-memory value still drives this visit.
    }
  }
  return startedAt;
}

/** Seconds left in the thinking period. Null until the browser has taken over. */
export function useThinkingTimer(slug: string): number | null {
  const subscribe = useCallback((onChange: () => void) => {
    const timer = setInterval(onChange, 500);
    // Background tabs throttle timers, so check again as soon as the tab is visible.
    document.addEventListener("visibilitychange", onChange);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onChange);
    };
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => remainingSeconds(startTimeOf(slug), Date.now()),
    () => null,
  );
}

export const TOTAL_SECONDS = THINKING_PERIOD_MS / 1000;
