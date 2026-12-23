"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { traceBinarySearch, type BinarySearchStep } from "@/lib/algorithms/binary-search";
import { Choices } from "./choices";
import { Explanation, type Tone } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

const VALUES = [3, 8, 12, 17, 23, 31, 42, 56, 64, 71];
const TARGETS = ["31", "8", "64", "50"] as const;
type Target = (typeof TARGETS)[number];

interface Copy {
  legend: string;
  array: string;
  removed: string;
  start: (target: number) => string;
  describe: (step: BinarySearchStep, target: number) => string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "Find this number",
    array: "Sorted array",
    removed: "ruled out",
    start: (target) => `We want ${target}. The array is sorted, so the whole range from low to high is still possible.`,
    describe: ({ mid, outcome }, target) => {
      if (mid === null) return `low has passed high, so nothing is left to check. ${target} is not in the array and the answer is -1.`;
      const value = VALUES[mid];
      if (outcome === "found") return `The middle value is ${value}. That is the target, so the answer is index ${mid}.`;
      return outcome === "go-right"
        ? `The middle value ${value} is smaller than ${target}. Everything from ${value} leftwards is too small, so low moves to ${mid + 1}.`
        : `The middle value ${value} is larger than ${target}. Everything from ${value} rightwards is too large, so high moves to ${mid - 1}.`;
    },
  },
  bn: {
    legend: "যে সংখ্যাটি খুঁজব",
    array: "সাজানো array",
    removed: "বাদ",
    start: (target) => `আমরা ${target} খুঁজছি। array সাজানো, তাই low থেকে high পর্যন্ত যেকোনো জায়গায় এটি থাকতে পারে।`,
    describe: ({ mid, outcome }, target) => {
      if (mid === null) return `low এখন high-কে পার হয়ে গেছে, দেখার মতো আর কিছু বাকি নেই। ${target} এই array-তে নেই, তাই উত্তর -1।`;
      const value = VALUES[mid];
      if (outcome === "found") return `মাঝের মান ${value}। এটিই আমাদের target, তাই উত্তর index ${mid}।`;
      return outcome === "go-right"
        ? `মাঝের মান ${value}, যা ${target}-এর চেয়ে ছোট। ${value} এবং তার বাঁ দিকের সবকিছু আরও ছোট, তাই low চলে যায় ${mid + 1}-এ।`
        : `মাঝের মান ${value}, যা ${target}-এর চেয়ে বড়। ${value} এবং তার ডান দিকের সবকিছু আরও বড়, তাই high চলে আসে ${mid - 1}-এ।`;
    },
  },
};

function Player({ target, lang, t }: VisualProps & { target: number }) {
  const copy = COPY[lang];
  const trace = traceBinarySearch(VALUES, target);
  const stepper = useStepper(trace.length + 1);
  const step = stepper.index === 0 ? null : trace[stepper.index - 1];
  const low = step?.low ?? 0;
  const high = step?.high ?? VALUES.length - 1;
  const tone: Tone = step?.outcome === "found" ? "success" : step?.outcome === "missing" ? "error" : "normal";

  return (
    <div className="space-y-5">
      <ol aria-label={copy.array} className="grid grid-cols-10 gap-1 sm:gap-1.5">
        {VALUES.map((value, index) => {
          const isMid = step?.mid === index;
          const isOut = index < low || index > high;
          const cell = isMid
            ? step.outcome === "found"
              ? "border-accent bg-accent text-on-accent"
              : "border-brand bg-brand text-on-brand"
            : isOut
              ? "border-dashed border-line-strong text-muted opacity-60"
              : "border-line-strong bg-canvas text-ink";
          return (
            <li key={value} className="text-center">
              <span className="block font-label text-xs text-muted">{index}</span>
              <span
                className={`mt-1 grid h-11 place-items-center rounded-md border-2 font-mono text-sm font-medium tabular-nums transition-colors duration-300 sm:h-12 sm:text-base ${cell}`}
              >
                {value}
              </span>
              {isOut && <span className="sr-only">{copy.removed}</span>}
              <span className="mt-1 flex min-h-12 flex-col font-label text-xs leading-4 text-ink">
                {step?.mid === index && <span className="font-semibold text-brand-text">mid</span>}
                {low === index && <span>low</span>}
                {high === index && <span>high</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <Explanation tone={tone}>
        {step ? copy.describe(step, target) : copy.start(target)}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
    </div>
  );
}

export function BinarySearchVisual({ lang, t }: VisualProps) {
  const [target, setTarget] = useState<Target>("31");
  return (
    <div className="space-y-5">
      <Choices
        legend={COPY[lang].legend}
        options={TARGETS.map((value) => ({ value, label: value }))}
        value={target}
        onChange={setTarget}
        mono
      />
      <Player key={target} target={Number(target)} lang={lang} t={t} />
    </div>
  );
}
