"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { VisualBlock } from "@/domain/answer";
import type { SimulationId } from "@/domain/visual";
import { FlowDiagram } from "./flow-diagram";
import type { VisualProps } from "./types";

const TracePlayer = dynamic(() => import("./trace/trace-player").then((m) => m.TracePlayer));
const GrowthChart = dynamic(() => import("./growth-chart").then((m) => m.GrowthChart));

/** Every simulation is its own chunk, so a page downloads only what it shows. */
const SIMULATIONS: Record<SimulationId, ComponentType<VisualProps>> = {
  "binary-search": dynamic(() => import("./binary-search").then((m) => m.BinarySearchVisual)),
  "bracket-stack": dynamic(() => import("./bracket-stack").then((m) => m.BracketStackVisual)),
  "payment-dispatch": dynamic(() => import("./payment-dispatch").then((m) => m.PaymentDispatchVisual)),
  "class-explosion": dynamic(() => import("./class-explosion").then((m) => m.ClassExplosionVisual)),
  "base62-encoder": dynamic(() => import("./base62-encoder").then((m) => m.Base62EncoderVisual)),
  "retry-timeline": dynamic(() => import("./retry-timeline").then((m) => m.RetryTimelineVisual)),
  "sql-joins": dynamic(() => import("./sql-joins").then((m) => m.SqlJoinsVisual)),
  "document-model": dynamic(() => import("./document-model").then((m) => m.DocumentModelVisual)),
  "jwt-inspector": dynamic(() => import("./jwt-inspector").then((m) => m.JwtInspectorVisual)),
  "token-bucket": dynamic(() => import("./token-bucket").then((m) => m.TokenBucketVisual)),
  "idempotency-lab": dynamic(() => import("./idempotency-lab").then((m) => m.IdempotencyLabVisual)),
  "release-rollback": dynamic(() => import("./release-rollback").then((m) => m.ReleaseRollbackVisual)),
};

export function Simulation({ id, ...props }: VisualProps & { id: SimulationId }) {
  const Component = SIMULATIONS[id];
  return <Component {...props} />;
}

/** Picks the component that a stored visual names, and hands it the stored data. */
export function Visual({ visual, lang, t }: VisualProps & { visual: VisualBlock }) {
  switch (visual.component) {
    case "trace":
      return <TracePlayer trace={visual} lang={lang} t={t} />;
    case "growth-chart":
      return <GrowthChart chart={visual} lang={lang} />;
    case "flow":
      return <FlowDiagram flow={visual} lang={lang} t={t} />;
    case "simulation":
      return <Simulation id={visual.id} lang={lang} t={t} />;
  }
}
