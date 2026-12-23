export interface BucketConfig {
  capacity: number;
  refillPerSecond: number;
}

export interface Bucket {
  tokens: number;
  /** Milliseconds timestamp of the last refill. */
  updatedAt: number;
}

export function refill(bucket: Bucket, now: number, config: BucketConfig): Bucket {
  const elapsedSeconds = Math.max(0, now - bucket.updatedAt) / 1000;
  return {
    tokens: Math.min(config.capacity, bucket.tokens + elapsedSeconds * config.refillPerSecond),
    updatedAt: Math.max(now, bucket.updatedAt),
  };
}

/** Refills first, then spends one token if a whole one is available. */
export function takeToken(
  bucket: Bucket,
  now: number,
  config: BucketConfig,
): { allowed: boolean; bucket: Bucket } {
  const current = refill(bucket, now, config);
  if (current.tokens < 1) return { allowed: false, bucket: current };
  return { allowed: true, bucket: { ...current, tokens: current.tokens - 1 } };
}
