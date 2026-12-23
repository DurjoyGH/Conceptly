"use client";

import { useState, type CSSProperties } from "react";
import { RichText } from "@/components/ui/rich-text";
import type { BlockOf } from "@/domain/question";
import { Choices } from "./choices";
import { Explanation } from "./explanation";
import { StepControls } from "./step-controls";
import type { VisualProps } from "./types";
import { useStepper } from "./use-stepper";

type Flow = BlockOf<"flow">;
type FlowNode = Flow["nodes"][number];
type FlowStep = Flow["scenarios"][number]["steps"][number];
type Direction = "wide" | "tall";

interface Point {
  x: string;
  y: string;
}

/** Places nodes on a grid. Phones get the same grid turned on its side. */
function layout(nodes: FlowNode[], direction: Direction) {
  const columns = Math.max(...nodes.map((node) => node.col)) + 1;
  const rows = Math.max(...nodes.map((node) => node.row)) + 1;
  const [across, down] = direction === "wide" ? [columns, rows] : [rows, columns];
  const points = new Map<string, Point>(
    nodes.map((node) => {
      const [x, y] = direction === "wide" ? [node.col, node.row] : [node.row, node.col];
      return [node.id, { x: `${((x + 0.5) / across) * 100}%`, y: `${((y + 0.5) / down) * 100}%` }];
    }),
  );
  return { points, across, height: down * (direction === "wide" ? 104 : 84) };
}

function Canvas(props: {
  flow: Flow;
  step: FlowStep;
  stepKey: string;
  direction: Direction;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const { flow, step, direction } = props;
  const { points, across, height } = layout(flow.nodes, direction);
  const at = (id: string): Point => points.get(id) ?? { x: "0%", y: "0%" };
  const activeColor = step.tone === "error" ? "var(--danger)" : "var(--accent)";

  return (
    <div
      className={`relative ${direction === "wide" ? "hidden md:block" : "md:hidden"}`}
      style={{ height }}
    >
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        {flow.edges.map(({ from, to }) => (
          <line
            key={`${from}-${to}`}
            x1={at(from).x}
            y1={at(from).y}
            x2={at(to).x}
            y2={at(to).y}
            stroke="var(--line-strong)"
            strokeOpacity={0.55}
            strokeWidth={1.5}
          />
        ))}
        {step.hops.map(({ from, to }) => (
          <line
            key={`${props.stepKey}-${from}-${to}`}
            x1={at(from).x}
            y1={at(from).y}
            x2={at(to).x}
            y2={at(to).y}
            stroke={activeColor}
            strokeWidth={3}
          />
        ))}
      </svg>
      {step.hops.map(({ from, to }, index) => (
        <span
          key={`${props.stepKey}-${from}-${to}-dot`}
          aria-hidden="true"
          className="absolute -ms-1.5 -mt-1.5 size-3 animate-travel rounded-full"
          style={
            {
              background: activeColor,
              "--from-x": at(from).x,
              "--from-y": at(from).y,
              "--to-x": at(to).x,
              "--to-y": at(to).y,
              animationDelay: `${index * 500}ms`,
            } as CSSProperties
          }
        />
      ))}
      {flow.nodes.map((node) => {
        const active = step.nodes.includes(node.id);
        const failed = active && step.tone === "error";
        const state = failed
          ? "border-danger bg-danger-soft text-ink"
          : active
            ? "border-accent bg-accent-soft text-ink"
            : "border-line-strong bg-surface text-muted hover:text-ink";
        return (
          <button
            key={node.id}
            type="button"
            aria-pressed={props.selected === node.id}
            onClick={() => props.onSelect(node.id)}
            className={`absolute flex min-h-12 -translate-1/2 items-center justify-center rounded-lg border-2 px-1.5 py-1 text-center text-[0.8125rem] font-medium leading-tight transition-colors aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-brand-text ${state}`}
            style={{ left: at(node.id).x, top: at(node.id).y, width: `${(direction === "wide" ? 76 : 90) / across}%` }}
          >
            {node.label}
          </button>
        );
      })}
    </div>
  );
}

function ScenarioPlayer({ flow, scenarioIndex, lang, t }: VisualProps & { flow: Flow; scenarioIndex: number }) {
  const { steps } = flow.scenarios[scenarioIndex];
  const stepper = useStepper(steps.length, 3200);
  const [selected, setSelected] = useState<string | null>(null);
  const step = steps[stepper.index];
  const selectedNode = flow.nodes.find((node) => node.id === selected);
  const canvas = {
    flow,
    step,
    stepKey: `${scenarioIndex}-${stepper.index}`,
    selected,
    onSelect: (id: string) => setSelected((current) => (current === id ? null : id)),
  };

  return (
    <div className="space-y-4">
      <Canvas {...canvas} direction="wide" />
      <Canvas {...canvas} direction="tall" />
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
      <Explanation tone={step.tone} title={step.title} lines="[--lines:7] sm:[--lines:5] lg:[--lines:4]">
        <RichText>{step.text}</RichText>
        {step.payload && (
          <code className="block font-mono text-[0.8125rem] leading-(--rule) wrap-anywhere text-muted">{step.payload}</code>
        )}
      </Explanation>
      <StepControls stepper={stepper} lang={lang} t={t} />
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
