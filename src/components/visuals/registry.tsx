"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { VisualId } from "@/domain/question";
import type { VisualProps } from "./types";

/** Every simulation is its own chunk, so a page downloads only what it shows. */
export const VISUALS: Record<VisualId, ComponentType<VisualProps>> = {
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

export function Visual({ id, ...props }: VisualProps & { id: VisualId }) {
  const Component = VISUALS[id];
  return <Component {...props} />;
}
