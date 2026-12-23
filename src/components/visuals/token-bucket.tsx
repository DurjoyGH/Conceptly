"use client";

import { useEffect, useReducer } from "react";
import type { Lang } from "@/domain/localized";
import { refill, takeToken, type Bucket, type BucketConfig } from "@/lib/algorithms/token-bucket";
import { formatNumber } from "@/lib/format";
import { secondaryButton, primaryButton } from "@/components/ui/button-styles";
import { Explanation } from "./explanation";
import type { VisualProps } from "./types";

const CONFIG: BucketConfig = { capacity: 5, refillPerSecond: 0.5 };
const HISTORY = 8;
const BURST = 7;

interface State {
  bucket: Bucket;
  log: { id: number; allowed: boolean }[];
  sent: number;
}
type Action = { type: "tick"; now: number } | { type: "send"; now: number; count: number };

const INITIAL: State = { bucket: { tokens: CONFIG.capacity, updatedAt: 0 }, log: [], sent: 0 };

function reducer(state: State, action: Action): State {
  if (action.type === "tick") return { ...state, bucket: refill(state.bucket, action.now, CONFIG) };
  let { bucket, log, sent } = state;
  for (let i = 0; i < action.count; i += 1) {
    const result = takeToken(bucket, action.now, CONFIG);
    bucket = result.bucket;
    sent += 1;
    log = [{ id: sent, allowed: result.allowed }, ...log].slice(0, HISTORY);
  }
  return { bucket, log, sent };
}

interface Copy {
  bucket: string;
  rate: string;
  one: string;
  burst: string;
  log: string;
  none: string;
  full: string;
  some: string;
  empty: string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    bucket: "Tokens in the bucket",
    rate: "Holds 5. One new token every 2 seconds.",
    one: "Send 1 request",
    burst: "Send 7 at once",
    log: "Latest responses, newest first",
    none: "No requests yet",
    full: "The bucket is full. Up to 5 requests can go through at once, and extra tokens are not saved.",
    some: "Each allowed request took one token. The bucket keeps refilling at a steady rate.",
    empty: "No whole token is left, so the next request gets 429 Too Many Requests. Wait 2 seconds and one more will pass.",
  },
  bn: {
    bucket: "bucket-এ থাকা token",
    rate: "সর্বোচ্চ ৫টি থাকে। প্রতি ২ সেকেন্ডে ১টি নতুন token আসে।",
    one: "১টি request পাঠান",
    burst: "একসঙ্গে ৭টি পাঠান",
    log: "সর্বশেষ response, নতুনটি আগে",
    none: "এখনো কোনো request নেই",
    full: "bucket ভরা। একসঙ্গে সর্বোচ্চ ৫টি request যেতে পারবে, এর বেশি token জমা থাকে না।",
    some: "প্রতিটি অনুমোদিত request একটি করে token নিয়েছে। bucket নির্দিষ্ট গতিতে আবার ভরছে।",
    empty: "একটি পুরো token-ও বাকি নেই, তাই পরের request পাবে 429 Too Many Requests। ২ সেকেন্ড পর আরেকটি যেতে পারবে।",
  },
};

export function TokenBucketVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [{ bucket, log }, dispatch] = useReducer(reducer, INITIAL);
  const isFull = bucket.tokens >= CONFIG.capacity;
  const whole = Math.floor(bucket.tokens);

  useEffect(() => {
    if (isFull) return;
    const timer = setInterval(() => dispatch({ type: "tick", now: Date.now() }), 200);
    return () => clearInterval(timer);
  }, [isFull]);

  const send = (count: number) => dispatch({ type: "send", now: Date.now(), count });

  return (
    <div className="space-y-5">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-sm text-muted">{copy.bucket}</p>
          <div className="mt-2 flex items-end gap-4">
            <div
              role="img"
              aria-label={`${copy.bucket}: ${formatNumber(whole, lang)}`}
              className="flex h-48 w-28 flex-col-reverse gap-1.5 rounded-b-2xl border-2 border-t-0 border-line-strong p-2"
            >
              {Array.from({ length: CONFIG.capacity }, (_, index) => {
                const fraction = Math.max(0, Math.min(1, bucket.tokens - index));
                return (
                  <span key={index} className="relative flex-1 overflow-hidden rounded-md bg-soft">
                    <span
                      className={`absolute inset-0 origin-left ${fraction === 1 ? "bg-accent" : "bg-line-strong opacity-50"}`}
                      style={{ transform: `scaleX(${fraction})` }}
                    />
                  </span>
                );
              })}
            </div>
            <span className="text-4xl font-semibold tabular-nums">{formatNumber(whole, lang)}</span>
          </div>
          <p className="mt-2 text-sm text-muted">{copy.rate}</p>
        </div>
        <div>
          <p className="text-sm text-muted">{copy.log}</p>
          <ol className="mt-2 grid min-h-40 grid-cols-2 content-start gap-2">
            {log.length === 0 && <li className="col-span-2 text-sm text-muted">{copy.none}</li>}
            {log.map(({ id, allowed }) => (
              <li
                key={id}
                className={`animate-settle rounded-md px-3 py-1.5 font-mono text-sm ${allowed ? "bg-accent-soft text-ink" : "bg-danger-soft text-danger"}`}
              >
                #{id} {allowed ? "200" : "429"}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => send(1)} className={primaryButton}>
          {copy.one}
        </button>
        <button type="button" onClick={() => send(BURST)} className={secondaryButton}>
          {copy.burst}
        </button>
      </div>
      <Explanation tone={whole === 0 ? "error" : "normal"}>
        {isFull ? copy.full : whole === 0 ? copy.empty : copy.some}
      </Explanation>
    </div>
  );
}
