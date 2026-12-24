"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { VisualOf } from "@/domain/answer";
import { Choices } from "./choices";
import { StepControls } from "./step-controls";
import { StepExplanation } from "./step-explanation";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

type Flow = VisualOf<"flow">;

// React Flow is only needed on pages that draw a system.
const FlowCanvas = dynamic(() => import("./flow-canvas").then((module) => module.FlowCanvas), {
  ssr: false,
  loading: () => <div className="h-80" />,
});

function ScenarioPlayer({ flow, scenarioIndex, lang, t }: VisualProps & { flow: Flow; scenarioIndex: number }) {
  const { steps } = flow.scenarios[scenarioIndex];
  const stepper = useStepper(steps.length, 3200);
  const [selected, setSelected] = useState<string | null>(null);
  const step = steps[stepper.index];
  const selectedNode = flow.nodes.find((node) => node.id === selected);
  const toggle = (id: string) => setSelected((current) => (current === id ? null : id));

  return (
    <div className="space-y-4">
      <StepControls stepper={stepper} lang={lang} t={t} />
      <StepExplanation steps={steps} index={stepper.index} />
      <FlowCanvas flow={flow} step={step} stepKey={`${scenarioIndex}-${stepper.index}`} selected={selected} onSelect={toggle} />
      <p aria-live="polite" className="min-h-12 text-sm text-muted">
        {selectedNode ? (
          <>
            <span className="font-semibold text-ink">{selectedNode.label}</span>{" "}
            <RichText>{selectedNode.detail}</RichText>
          </>
        ) : (
          t.nodeHint
        )}
      </p>
    </div>
  );
}

/** Draws any system flow described in question content. */
export function FlowDiagram({ flow, lang, t }: VisualProps & { flow: Flow }) {
  const [scenarioId, setScenarioId] = useState(flow.scenarios[0].id);
  const scenarioIndex = Math.max(0, flow.scenarios.findIndex((scenario) => scenario.id === scenarioId));

  return (
    <div className="space-y-5">
      <p className="font-semibold">{flow.title}</p>
      {flow.scenarios.length > 1 && (
        <Choices
          legend={t.scenario}
          options={flow.scenarios.map(({ id, label }) => ({ value: id, label }))}
          value={scenarioId}
          onChange={setScenarioId}
        />
      )}
      <ScenarioPlayer key={scenarioId} flow={flow} scenarioIndex={scenarioIndex} lang={lang} t={t} />
    </div>
  );
}
