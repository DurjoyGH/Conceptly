"use client";

import { useId, useState } from "react";
import type { Lang } from "@/domain/localized";
import { isBracketString, traceBrackets, type BracketStep } from "@/lib/algorithms/brackets";
import { Choices } from "./choices";
import { Explanation, type Tone } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

const EXAMPLES = ["{[()]}", "([)]", "())", "(["] as const;
const MAX_LENGTH = 10;

interface Copy {
  legend: string;
  input: string;
  invalid: string;
  stack: string;
  empty: string;
  top: string;
  start: string;
  describe: (step: BracketStep, char: string, top: string) => string;
}

const COPY: Record<Lang, Copy> = {
  en: {
    legend: "Try an example",
    input: "Or type your own brackets",
    invalid: "Use only ( ) [ ] { }, up to 10 characters",
    stack: "Stack",
    empty: "empty",
    top: "top",
    start: "We read the string from left to right. The stack will hold every bracket that is still open.",
    describe: ({ action }, char, top) =>
      ({
        push: `${char} opens a pair. Push it, because it must be closed before anything under it.`,
        pop: `${char} closes the bracket on top of the stack. They match, so pop it.`,
        mismatch: `${char} arrived, but the most recent open bracket is ${top}. The order is wrong, so the string is not valid.`,
        "nothing-open": `${char} arrived, but nothing is open. The string is not valid.`,
        "all-closed": "The string has ended and the stack is empty. Every bracket was closed in order, so it is valid.",
        "left-open": `The string has ended, but ${top} is still open. The string is not valid.`,
      })[action],
  },
  bn: {
    legend: "একটি উদাহরণ দেখুন",
    input: "অথবা নিজের মতো bracket লিখুন",
    invalid: "শুধু ( ) [ ] { } লিখুন, সর্বোচ্চ ১০টি",
    stack: "Stack",
    empty: "খালি",
    top: "উপরে",
    start: "আমরা string-টি বাঁ থেকে ডানে পড়ব। যেসব bracket এখনো বন্ধ হয়নি, সেগুলো stack-এ থাকবে।",
    describe: ({ action }, char, top) =>
      ({
        push: `${char} একটি নতুন জোড়া খুলল। এটিকে push করি, কারণ নিচেরগুলোর আগে এটিকেই বন্ধ হতে হবে।`,
        pop: `${char} এসে stack-এর একদম উপরের bracket-টি বন্ধ করল। জোড়া মিলেছে, তাই pop করি।`,
        mismatch: `${char} এসেছে, কিন্তু সবশেষে খোলা bracket ছিল ${top}। ক্রম মেলেনি, তাই string-টি valid নয়।`,
        "nothing-open": `${char} এসেছে, কিন্তু কোনো bracket খোলা নেই। তাই string-টি valid নয়।`,
        "all-closed": "string শেষ, stack-ও খালি। সব bracket ঠিক ক্রমে বন্ধ হয়েছে, তাই এটি valid।",
        "left-open": `string শেষ, কিন্তু ${top} এখনো খোলা। তাই string-টি valid নয়।`,
      })[action],
  },
};

function toneOf(step: BracketStep | null): Tone {
  if (!step || step.action === "push" || step.action === "pop") return "normal";
  return step.action === "all-closed" ? "success" : "error";
}

function Player({ input, lang, t }: VisualProps & { input: string }) {
  const copy = COPY[lang];
  const trace = traceBrackets(input);
  const stepper = useStepper(trace.length + 1);
  const step = stepper.index === 0 ? null : trace[stepper.index - 1];
  const stack = step?.stack ?? [];
  const position = step?.index ?? -1;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-[1fr_6rem] items-end gap-6">
        <ol className="flex flex-wrap gap-1.5 self-center">
          {[...input].map((char, index) => (
            <li
              key={index}
              aria-current={index === position ? "step" : undefined}
              className={`grid size-10 place-items-center rounded-md border-2 font-mono text-lg font-medium transition-colors duration-300 ${
                index === position
                  ? "border-brand bg-brand text-on-brand"
                  : index < position
                    ? "border-line bg-soft text-muted"
                    : "border-line-strong bg-canvas text-ink"
              }`}
            >
              {char}
            </li>
          ))}
        </ol>
        <div>
          <ol
            aria-label={copy.stack}
            className="flex h-56 flex-col-reverse gap-1 rounded-b-lg border-2 border-t-0 border-line-strong p-1.5"
          >
            {stack.length === 0 && <li className="py-1 text-center text-sm text-muted">{copy.empty}</li>}
            {stack.map((char, index) => (
              <li
                key={index}
                className="flex min-h-0 max-h-10 flex-1 animate-settle items-center justify-center rounded bg-accent-soft font-mono font-medium text-ink"
              >
                {char}
                {index === stack.length - 1 && (
                  <span className="ms-2 font-label text-xs text-accent">{copy.top}</span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-1 text-center font-label text-sm text-muted">{copy.stack}</p>
        </div>
      </div>
      <Explanation tone={toneOf(step)}>
        {step ? copy.describe(step, input[step.index] ?? "", step.stack.at(-1) ?? "") : copy.start}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
    </div>
  );
}

export function BracketStackVisual({ lang, t }: VisualProps) {
  const copy = COPY[lang];
  const inputId = useId();
  const [draft, setDraft] = useState<string>(EXAMPLES[0]);
  const [input, setInput] = useState<string>(EXAMPLES[0]);
  const isValid = isBracketString(draft) && draft.length <= MAX_LENGTH;

  const update = (value: string) => {
    setDraft(value);
    if (value !== "" && isBracketString(value) && value.length <= MAX_LENGTH) setInput(value);
  };

  return (
    <div className="space-y-5">
      <Choices
        legend={copy.legend}
        options={EXAMPLES.map((value) => ({ value, label: value }))}
        value={EXAMPLES.find((example) => example === draft) ?? null}
        onChange={update}
        mono
      />
      <div>
        <label htmlFor={inputId} className="mb-2 block text-sm text-muted">
          {copy.input}
        </label>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => update(event.target.value)}
          aria-invalid={!isValid}
          aria-describedby={`${inputId}-help`}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="h-11 w-full max-w-60 rounded-lg border border-line-strong bg-canvas px-3 font-mono text-base text-ink aria-invalid:border-danger"
        />
        <p id={`${inputId}-help`} className={`mt-1 text-sm ${isValid ? "text-muted" : "text-danger"}`}>
          {copy.invalid}
        </p>
      </div>
      <Player key={input} input={input} lang={lang} t={t} />
    </div>
  );
}
