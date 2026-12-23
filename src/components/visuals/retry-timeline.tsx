"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { planRetries } from "@/lib/algorithms/retry";
import { fill } from "@/lib/format";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

const OUTCOMES = ["1", "3", "never"] as const;
type Outcome = (typeof OUTCOMES)[number];
const MAX_ATTEMPTS = 5;
const LONGEST_WAIT = 2 ** (MAX_ATTEMPTS - 2);

interface Copy {
  legend: string;
  outcomes: Record<Outcome, string>;
  attempt: string;
  sent: string;
  failed: string;
  wait: string;
  start: string;
  failedText: string;
  sentText: string;
  dead: string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "The SMS provider",
    outcomes: { "1": "Works", "3": "Recovers on attempt 3", never: "Stays down" },
    attempt: "Attempt {n} at {at} s",
    sent: "Sent",
    failed: "Failed",
    wait: "wait {s} s",
    start: "A worker takes one SMS job from the queue. Press Next to make the first attempt.",
    failedText: "The provider timed out. The wait doubles after each failure, which gives the provider room to recover.",
    sentText: "The provider accepted the message. The worker marks it as sent and removes the job from the queue.",
    dead: "Five attempts failed. The job moves to the dead-letter queue, where an engineer can inspect it and send it again. Other jobs are not blocked.",
  },
  bn: {
    legend: "SMS provider-এর অবস্থা",
    outcomes: { "1": "ঠিক আছে", "3": "তৃতীয় চেষ্টায় ঠিক হয়", never: "বন্ধই থাকে" },
    attempt: "চেষ্টা {n}, {at} সেকেন্ডে",
    sent: "পাঠানো হয়েছে",
    failed: "ব্যর্থ",
    wait: "{s} সেকেন্ড অপেক্ষা",
    start: "একটি worker queue থেকে একটি SMS job নিল। প্রথম চেষ্টা দেখতে “পরের ধাপ” চাপুন।",
    failedText: "Provider সময়মতো সাড়া দেয়নি। প্রতিবার ব্যর্থ হলে অপেক্ষা দ্বিগুণ হয়, এতে provider ঠিক হওয়ার সময় পায়।",
    sentText: "Provider বার্তাটি গ্রহণ করেছে। worker একে sent হিসেবে চিহ্নিত করে job-টি queue থেকে সরিয়ে দেয়।",
    dead: "পাঁচটি চেষ্টাই ব্যর্থ। job-টি dead-letter queue-তে যায়, সেখানে একজন engineer দেখে আবার পাঠাতে পারেন। অন্য job আটকে থাকে না।",
  },
};

function Player({ outcome, lang, t }: VisualProps & { outcome: Outcome }) {
  const copy = COPY[lang];
  const { attempts, deadLettered } = planRetries({
    succeedsOn: outcome === "never" ? null : Number(outcome),
    maxAttempts: MAX_ATTEMPTS,
    baseSeconds: 1,
  });
  const stepper = useStepper(attempts.length + (deadLettered ? 2 : 1), 1600);
  const shown = attempts.slice(0, stepper.index);
  const isDead = stepper.index > attempts.length;
  const current = shown.at(-1);

  return (
    <div className="space-y-5">
      <ol className="min-h-60 space-y-2">
        {shown.map(({ attempt, at, ok }) => {
          const wait = 2 ** (attempt - 1);
          const waits = !ok && attempt < MAX_ATTEMPTS;
          return (
            <li key={attempt} className="grid min-h-10 animate-settle grid-cols-[10rem_1fr] items-center gap-3 text-sm">
              <span className={`flex items-start gap-2 ${ok ? "text-accent" : "text-danger"}`}>
                {ok ? <Check aria-hidden size={18} className="shrink-0" /> : <X aria-hidden size={18} className="shrink-0" />}
                <span className="leading-tight">
                  <span className="block text-ink">{fill(copy.attempt, { n: attempt, at })}</span>
                  {ok ? copy.sent : copy.failed}
                </span>
              </span>
              {waits && (
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 rounded-full bg-warn"
                    style={{ width: `${(wait / LONGEST_WAIT) * 60}%` }}
                  />
                  <span className="shrink-0 text-muted">{fill(copy.wait, { s: wait })}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <Explanation lines="[--lines:4] sm:[--lines:2]" tone={isDead ? "error" : current?.ok ? "success" : "normal"}>
        {isDead ? copy.dead : current ? (current.ok ? copy.sentText : copy.failedText) : copy.start}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
    </div>
  );
}

export function RetryTimelineVisual({ lang, t }: VisualProps) {
  const [outcome, setOutcome] = useState<Outcome>("3");
  const copy = COPY[lang];
  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={OUTCOMES.map((value) => ({ value, label: copy.outcomes[value] }))}
        value={outcome}
        onChange={setOutcome}
      />
      <Player key={outcome} outcome={outcome} lang={lang} t={t} />
    </div>
  );
}
