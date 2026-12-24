import type { ReactNode } from "react";
import { RichText } from "@/components/ui/rich-text";
import { Explanation, type Tone } from "./explanation";

interface Step {
  title: string;
  text: string;
  tone: Tone;
  payload?: string;
}

function StepText({ step }: { step: Step }): ReactNode {
  return (
    <>
      <p className="pe-4 font-semibold">{step.title}</p>
      <p>
        <RichText>{step.text}</RichText>
      </p>
      {step.payload && (
        <code className="block font-mono text-[0.8125rem] leading-(--rule) wrap-anywhere text-muted">{step.payload}</code>
      )}
    </>
  );
}

/**
 * The text of the current step. Hidden copies of every other step give the box
 * the height of the longest one, so nothing below it moves.
 */
export function StepExplanation({ steps, index }: { steps: Step[]; index: number }) {
  return (
    <Explanation tone={steps[index].tone} lines="[--lines:2]">
      <div className="grid">
        {steps.map((step, position) => (
          <div key={position} aria-hidden="true" className="invisible col-start-1 row-start-1">
            <StepText step={step} />
          </div>
        ))}
        <div data-current-step className="col-start-1 row-start-1">
          <StepText step={steps[index]} />
        </div>
      </div>
    </Explanation>
  );
}
