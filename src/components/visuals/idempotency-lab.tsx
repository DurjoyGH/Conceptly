"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { fill, formatNumber } from "@/lib/format";
import { primaryButton, secondaryButton } from "@/components/ui/button-styles";
import { Choices } from "./choices";
import { Explanation, type Tone } from "./explanation";
import type { VisualProps } from "./types";

const MODES = ["without", "with"] as const;
type Mode = (typeof MODES)[number];

const AMOUNT = 1200;
const KEY = "7f3c-91ab";
const MAX_ATTEMPTS = 4;

interface Copy {
  legend: string;
  modes: Record<Mode, string>;
  pay: string;
  retry: string;
  reset: string;
  requests: string;
  charges: string;
  total: string;
  lost: string;
  processed: string;
  replayed: string;
  empty: string;
  start: string;
  first: string;
  again: Record<Mode, string>;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "The payment request is sent",
    modes: { without: "Without a key", with: "With an idempotency key" },
    pay: "Pay 1200 BDT",
    retry: "Retry the payment",
    reset: "Start over",
    requests: "Requests the server received",
    charges: "Charges on the card",
    total: "Total charged: {total} BDT",
    lost: "Charged, but the response was lost",
    processed: "Charged again",
    replayed: "Key seen before, saved result returned",
    empty: "None yet",
    start: "Press Pay. The server will charge the card, but the network will drop its response.",
    first: "The app shows a timeout. It cannot tell whether the payment worked, so the natural reaction is to retry.",
    again: {
      without: "The server sees a brand new request and charges the card again. The customer has now paid more than once.",
      with: "The server finds the same key, skips the charge and returns the saved result. You can retry as often as you like.",
    },
  },
  bn: {
    legend: "payment request পাঠানো হবে",
    modes: { without: "key ছাড়া", with: "idempotency key সহ" },
    pay: "1200 টাকা পরিশোধ করুন",
    retry: "আবার চেষ্টা করুন",
    reset: "নতুন করে শুরু",
    requests: "সার্ভার যেসব request পেয়েছে",
    charges: "কার্ড থেকে কাটা টাকা",
    total: "মোট কাটা হয়েছে: {total} টাকা",
    lost: "টাকা কাটা হয়েছে, কিন্তু response হারিয়ে গেছে",
    processed: "আবার টাকা কাটা হয়েছে",
    replayed: "key আগে দেখা, সংরক্ষিত ফল ফেরত",
    empty: "এখনো কিছু নেই",
    start: "পরিশোধ করার বোতামটি চাপুন। সার্ভার টাকা কাটবে, কিন্তু network-এ response হারিয়ে যাবে।",
    first: "app-এ timeout দেখাচ্ছে। payment হয়েছে কি না, app তা জানে না। তাই স্বাভাবিকভাবেই সে আবার চেষ্টা করবে।",
    again: {
      without: "সার্ভার একে সম্পূর্ণ নতুন request ভেবে আবার টাকা কেটেছে। গ্রাহক এখন একাধিকবার টাকা দিয়ে ফেলেছেন।",
      with: "সার্ভার একই key খুঁজে পেয়েছে, তাই টাকা না কেটে আগের সংরক্ষিত ফল ফেরত দিয়েছে। যতবার খুশি retry করা যায়।",
    },
  },
};

export function IdempotencyLabVisual({ lang }: VisualProps) {
  const copy = COPY[lang];
  const [mode, setMode] = useState<Mode>("without");
  const [attempts, setAttempts] = useState(0);
  const charges = mode === "with" ? Math.min(attempts, 1) : attempts;
  const tone: Tone = attempts < 2 ? "normal" : mode === "with" ? "success" : "error";

  const outcome = (attempt: number) => {
    if (attempt === 1) return copy.lost;
    return mode === "with" ? copy.replayed : copy.processed;
  };

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={MODES.map((value) => ({ value, label: copy.modes[value] }))}
        value={mode}
        onChange={(value) => {
          setMode(value);
          setAttempts(0);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAttempts((count) => Math.min(count + 1, MAX_ATTEMPTS))}
          aria-disabled={attempts === MAX_ATTEMPTS}
          className={`${primaryButton} aria-disabled:opacity-50`}
        >
          {attempts === 0 ? copy.pay : copy.retry}
        </button>
        {attempts > 0 && (
          <button type="button" onClick={() => setAttempts(0)} className={secondaryButton}>
            {copy.reset}
          </button>
        )}
      </div>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <div>
          <p className="mb-2 text-sm text-muted">{copy.requests}</p>
          <ol className="min-h-36 space-y-2 md:min-h-64">
            {attempts === 0 && <li className="text-sm text-muted">{copy.empty}</li>}
            {Array.from({ length: attempts }, (_, index) => (
              <li key={index} className="animate-settle rounded-lg bg-soft px-3 py-2 text-sm">
                <span className="font-mono">POST /payments</span>
                {mode === "with" && <span className="ms-2 font-mono text-brand-text">key {KEY}</span>}
                <span className="block text-muted">{outcome(index + 1)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">{copy.charges}</p>
          <ol className="space-y-1 font-mono text-sm">
            {charges === 0 && <li className="font-sans text-muted">{copy.empty}</li>}
            {Array.from({ length: charges }, (_, index) => (
              <li key={index} className="flex animate-settle justify-between border-b border-line py-1.5">
                <span>ch_{index + 1}</span>
                <span className="tabular-nums">{AMOUNT}</span>
              </li>
            ))}
          </ol>
          <p className={`mt-3 font-semibold ${charges > 1 ? "text-danger" : "text-ink"}`}>
            {fill(copy.total, { total: formatNumber(charges * AMOUNT, lang) })}
          </p>
        </div>
      </div>
      <Explanation tone={tone}>
        {attempts === 0 ? copy.start : attempts === 1 ? copy.first : copy.again[mode]}
      </Explanation>
    </div>
  );
}
