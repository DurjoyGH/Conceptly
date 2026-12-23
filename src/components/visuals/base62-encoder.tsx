"use client";

import { useState } from "react";
import type { Lang } from "@/domain/localized";
import { toBase62, traceBase62 } from "@/lib/algorithms/base62";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

const IDS = ["125", "11157", "9876543"] as const;
type Id = (typeof IDS)[number];

const COPY: Record<
  Lang,
  {
    legend: string;
    headers: [string, string, string, string];
    start: string;
    step: (value: number, remainder: number, char: string) => string;
    done: (code: string) => string;
  }
> = {
  en: {
    legend: "Database ID",
    headers: ["Number", "÷ 62", "Remainder", "Character"],
    start: "Divide the ID by 62 again and again. Each remainder picks one character from 0-9, a-z and A-Z.",
    step: (value, remainder, char) => `${value} leaves a remainder of ${remainder}, and position ${remainder} in the alphabet is "${char}". New characters go on the left.`,
    done: (code) => `Nothing is left to divide. The short link ends in "${code}". Two different IDs can never give the same code.`,
  },
  bn: {
    legend: "Database ID",
    headers: ["সংখ্যা", "÷ 62", "ভাগশেষ", "অক্ষর"],
    start: "ID-কে বারবার 62 দিয়ে ভাগ করি। প্রতিটি ভাগশেষ 0-9, a-z আর A-Z থেকে একটি অক্ষর বেছে নেয়।",
    step: (value, remainder, char) => `${value}-কে ভাগ করলে ভাগশেষ ${remainder}, আর তালিকার ${remainder} নম্বর অবস্থানে আছে "${char}"। নতুন অক্ষর বাঁ দিকে বসে।`,
    done: (code) => `ভাগ করার মতো আর কিছু নেই। short link-এর শেষে বসবে "${code}"। দুটি আলাদা ID থেকে কখনো একই code আসবে না।`,
  },
};

function Player({ id, lang, t }: VisualProps & { id: number }) {
  const copy = COPY[lang];
  const trace = traceBase62(id);
  const stepper = useStepper(trace.length + 2);
  const shown = trace.slice(0, stepper.index);
  const isDone = stepper.index > trace.length;
  const current = shown.at(-1);
  const code = shown.map((step) => step.char).reverse().join("");

  return (
    <div className="space-y-5">
      <p className="rounded-lg bg-soft px-4 py-3 font-mono text-base wrap-anywhere sm:text-lg">
        <span className="text-muted">sho.rt/</span>
        <span className="font-medium text-accent">{code.padStart(toBase62(id).length, "·")}</span>
      </p>
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="border-b border-line text-start text-muted">
            {copy.headers.map((header) => (
              <th key={header} scope="col" className="py-2 pe-2 text-start font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono tabular-nums">
          {trace.map((step, index) => (
            <tr key={step.value} className={`border-b border-line ${index < stepper.index ? "" : "invisible"}`}>
              <td className="py-2 pe-2">{step.value}</td>
              <td className="py-2 pe-2">{step.quotient}</td>
              <td className="py-2 pe-2">{step.remainder}</td>
              <td className="py-2 pe-2 font-medium text-accent">{step.char}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Explanation tone={isDone ? "success" : "normal"}>
        {isDone ? copy.done(code) : current ? copy.step(current.value, current.remainder, current.char) : copy.start}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
    </div>
  );
}

export function Base62EncoderVisual({ lang, t }: VisualProps) {
  const [id, setId] = useState<Id>("11157");
  return (
    <div className="space-y-5">
      <Choices
        legend={COPY[lang].legend}
        options={IDS.map((value) => ({ value, label: value }))}
        value={id}
        onChange={setId}
        mono
      />
      <Player key={id} id={Number(id)} lang={lang} t={t} />
    </div>
  );
}
