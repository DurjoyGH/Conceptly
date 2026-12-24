"use client";

import { createContext, useContext } from "react";
import type { Mark } from "@/domain/visual";

/** Border style changes along with color, so a mark is readable without seeing the hue. */
export const MARK_BOX: Record<Mark | "plain", string> = {
  plain: "border-line-strong bg-canvas text-ink",
  active: "border-brand bg-brand text-on-brand font-semibold",
  window: "border-brand-text bg-brand-soft text-ink",
  done: "border-accent border-b-4 bg-accent-soft text-ink",
  muted: "border-dashed border-line-strong bg-transparent text-muted",
  warn: "border-danger border-double border-4 bg-danger-soft text-ink",
};

export interface ShapeStyle {
  fill: string;
  stroke: string;
  text: string;
  width: number;
  dash?: string;
}

/** The same marks for SVG and canvas drawings. */
export const MARK_SHAPE: Record<Mark | "plain", ShapeStyle> = {
  plain: { fill: "var(--canvas)", stroke: "var(--line-strong)", text: "var(--ink)", width: 2 },
  active: { fill: "var(--brand)", stroke: "var(--brand)", text: "var(--on-brand)", width: 2 },
  window: { fill: "var(--brand-soft)", stroke: "var(--brand-text)", text: "var(--ink)", width: 2 },
  done: { fill: "var(--accent-soft)", stroke: "var(--accent)", text: "var(--ink)", width: 3.5 },
  muted: { fill: "var(--surface)", stroke: "var(--line-strong)", text: "var(--ink-muted)", width: 1.5, dash: "4 4" },
  warn: { fill: "var(--danger-soft)", stroke: "var(--danger)", text: "var(--ink)", width: 3.5, dash: "10 3" },
};

/** Line colors for links and edges. */
export const MARK_LINE: Record<Mark | "plain", { stroke: string; width: number; dash?: string }> = {
  plain: { stroke: "var(--line-strong)", width: 2 },
  active: { stroke: "var(--brand-text)", width: 4 },
  window: { stroke: "var(--brand-text)", width: 2.5 },
  done: { stroke: "var(--accent)", width: 3.5 },
  muted: { stroke: "var(--line-strong)", width: 1.5, dash: "4 4" },
  warn: { stroke: "var(--danger)", width: 3.5, dash: "10 3" },
};

/** What each mark means in the visual being shown. */
export const LegendContext = createContext<Partial<Record<Mark, string>>>({});

/** Joins a value with the meaning of its mark, for text alternatives. */
export function useDescribe(): (value: string, mark?: Mark, note?: string) => string {
  const legend = useContext(LegendContext);
  return (value, mark, note) => {
    const extra = [mark && legend[mark], note].filter(Boolean).join(", ");
    return extra ? `${value} (${extra})` : value;
  };
}

/** Tells screen readers what a mark means. */
export function MarkText({ mark }: { mark?: Mark }) {
  const legend = useContext(LegendContext);
  return mark && legend[mark] ? <span className="sr-only"> ({legend[mark]})</span> : null;
}
