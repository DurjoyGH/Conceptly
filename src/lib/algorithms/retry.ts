export interface RetryAttempt {
  attempt: number;
  /** Seconds since the first attempt. */
  at: number;
  ok: boolean;
}

export interface RetryPlan {
  attempts: RetryAttempt[];
  deadLettered: boolean;
}

/** Exponential backoff: the wait doubles after every failure. */
export function planRetries(options: {
  /** First attempt that succeeds, or null if the provider never recovers. */
  succeedsOn: number | null;
  maxAttempts: number;
  baseSeconds: number;
}): RetryPlan {
  const attempts: RetryAttempt[] = [];
  let at = 0;
  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    const ok = attempt === options.succeedsOn;
    attempts.push({ attempt, at, ok });
    if (ok) return { attempts, deadLettered: false };
    at += options.baseSeconds * 2 ** (attempt - 1);
  }
  return { attempts, deadLettered: true };
}
