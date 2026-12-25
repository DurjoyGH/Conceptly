"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Choices } from "../choices";
import { StepControls } from "../step-controls";
import { StepExplanation } from "../step-explanation";
import type { VisualProps } from "../types";
import { useStepper } from "../use-stepper";
import { ArrayPanel } from "./array-panel";
import { ClassesPanel } from "./classes-panel";
import { GridPanel } from "./grid-panel";
import { IntervalsPanel } from "./intervals-panel";
import { LinkedListPanel } from "./linked-list-panel";
import { LegendContext, MARK_BOX } from "./marks";
import { ObjectsPanel } from "./objects-panel";
import { MapPanel, QueuePanel, StackPanel, VarsPanel } from "./sequence-panels";
import { TreePanel } from "./tree-panel";
import type { Panel, Scenario, Trace } from "./types";

// Cytoscape is large, so only pages that draw a graph download it.
const GraphPanel = dynamic(() => import("./graph-panel").then((module) => module.GraphPanel), {
  ssr: false,
  loading: () => <div className="h-60" />,
});
const loadMotion = () => import("./motion-features").then((module) => module.default);

function PanelView({ panel, peers, t }: { panel: Panel; peers: Panel[]; t: VisualProps["t"] }) {
  const same = <K extends Panel["kind"]>(kind: K) =>
    peers.filter((peer): peer is Extract<Panel, { kind: K }> => peer.kind === kind);
  switch (panel.kind) {
    case "array":
      return <ArrayPanel panel={panel} peers={same("array")} t={t} />;
    case "stack":
      return <StackPanel panel={panel} peers={same("stack")} t={t} />;
    case "queue":
      return <QueuePanel panel={panel} peers={same("queue")} t={t} />;
    case "map":
      return <MapPanel panel={panel} peers={same("map")} t={t} />;
    case "vars":
      return <VarsPanel panel={panel} peers={same("vars")} t={t} />;
    case "grid":
      return <GridPanel panel={panel} peers={same("grid")} t={t} />;
    case "intervals":
      return <IntervalsPanel panel={panel} peers={same("intervals")} t={t} />;
    case "linked-list":
      return <LinkedListPanel panel={panel} peers={same("linked-list")} t={t} />;
    case "tree":
      return <TreePanel panel={panel} peers={same("tree")} t={t} />;
    case "graph":
      return <GraphPanel panel={panel} peers={same("graph")} t={t} />;
    case "classes":
      return <ClassesPanel panel={panel} peers={same("classes")} t={t} />;
    case "objects":
      return <ObjectsPanel panel={panel} peers={same("objects")} t={t} />;
  }
}

function ScenarioPlayer({ scenario, lang, t }: VisualProps & { scenario: Scenario }) {
  const { frames } = scenario;
  const stepper = useStepper(frames.length, 3600);
  const frame = frames[stepper.index];

  return (
    <div className="space-y-4">
      <StepControls stepper={stepper} lang={lang} t={t} />
      <StepExplanation steps={frames} index={stepper.index} />
      <div className="flex flex-wrap items-start gap-x-8 gap-y-5 pt-1">
        {frame.panels.map((panel, index) => (
          <div key={index} className={panel.kind === "stack" ? "" : "min-w-0 basis-full"}>
            <PanelView panel={panel} peers={frames.map((other) => other.panels[index])} t={t} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Plays an algorithm recorded as frames. Everything it shows comes from answer content. */
export function TracePlayer({ trace, lang, t }: VisualProps & { trace: Trace }) {
  const [scenarioId, setScenarioId] = useState(trace.scenarios[0].id);
  const scenario = trace.scenarios.find(({ id }) => id === scenarioId) ?? trace.scenarios[0];
  const legend = Object.fromEntries(trace.legend.map((entry) => [entry.mark, entry.text]));

  return (
    <LazyMotion features={loadMotion} strict>
      <MotionConfig reducedMotion="user">
        <LegendContext value={legend}>
          <div className="space-y-5">
            <p className="font-semibold">{trace.title}</p>
            {trace.scenarios.length > 1 && (
              <Choices
                legend={t.scenario}
                options={trace.scenarios.map(({ id, label }) => ({ value: id, label }))}
                value={scenarioId}
                onChange={setScenarioId}
              />
            )}
            <ScenarioPlayer key={scenario.id} scenario={scenario} lang={lang} t={t} />
            {trace.legend.length > 0 && (
              <ul aria-label={t.legend} className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3 text-sm text-muted">
                {trace.legend.map((entry) => (
                  <li key={entry.mark} className="flex items-center gap-2">
                    <span aria-hidden="true" className={`size-5 shrink-0 rounded border-2 ${MARK_BOX[entry.mark]}`} />
                    {entry.text}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </LegendContext>
      </MotionConfig>
    </LazyMotion>
  );
}
