import type { LocalizedText } from "@/domain/localized";
import type { FrameInput, Mark, PanelInput, TraceInput } from "@/domain/visual";

/*
 * Small helpers for writing visuals. They only build plain data, so an answer
 * can run the real algorithm here and record each step as a frame.
 */

type Panel<K extends PanelInput["kind"]> = Extract<PanelInput, { kind: K }>;
type Label = string | LocalizedText;
type Value = string | number | LocalizedText;
type Cell = Panel<"array">["cells"][number];
/** Positions that carry each mark, such as `{ active: [2], done: [0, 1] }`. */
export type Marks = Partial<Record<Mark, readonly number[]>>;

export const text = (en: string, bn: string): LocalizedText => ({ en, bn });

const toValue = (value: Value) => (typeof value === "number" ? String(value) : value);

/** Whole numbers from `from` up to and including `to`. Empty when `from` is larger. */
export function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

/** Turns plain values into cells. When a position has several marks, the last one listed wins. */
export function cells(values: readonly Value[], marks: Marks = {}, ids?: readonly string[]): Cell[] {
  return values.map((value, index) => {
    const mark = (Object.keys(marks) as Mark[]).findLast((name) => marks[name]?.includes(index));
    return { value: toValue(value), ...(mark && { mark }), ...(ids && { id: ids[index] }) };
  });
}

interface ArrayOptions {
  label?: Label;
  marks?: Marks;
  /** Names and positions. Positions outside the array are not drawn. */
  pointers?: Record<string, number>;
  ids?: readonly string[];
  view?: "cells" | "bars";
  showIndex?: boolean;
}

export function array(values: readonly Value[], options: ArrayOptions = {}): Panel<"array"> {
  const { label, marks, pointers = {}, ids, view, showIndex } = options;
  return {
    kind: "array",
    ...(label && { label }),
    cells: cells(values, marks, ids),
    pointers: Object.entries(pointers)
      .filter(([, at]) => at >= 0 && at < values.length)
      .map(([name, at]) => ({ at, label: name })),
    ...(view && { view }),
    ...(showIndex !== undefined && { showIndex }),
  };
}

/** Bottom of the stack first. */
export function stack(label: Label, values: readonly Value[], marks?: Marks): Panel<"stack"> {
  return { kind: "stack", label, items: cells(values, marks) };
}

/** Front of the queue first. */
export function queue(label: Label, values: readonly Value[], marks?: Marks): Panel<"queue"> {
  return { kind: "queue", label, items: cells(values, marks) };
}

/** `active` names the keys that this step reads or writes. */
export function map(
  label: Label,
  entries: Iterable<readonly [Value, Value]>,
  marks: Partial<Record<Mark, readonly Value[]>> = {},
): Panel<"map"> {
  return {
    kind: "map",
    label,
    entries: Array.from(entries, ([key, value]) => {
      const mark = (Object.keys(marks) as Mark[]).findLast((name) => marks[name]?.includes(key));
      return { key: toValue(key), value: toValue(value), ...(mark && { mark }) };
    }),
  };
}

/** Named values. `active` lists the names that changed in this step. */
export function vars(values: Record<string, Value>, active: readonly string[] = []): Panel<"vars"> {
  return {
    kind: "vars",
    items: Object.entries(values).map(([name, value]) => ({
      name,
      value: toValue(value),
      ...(active.includes(name) && { mark: "active" as const }),
    })),
  };
}

export function frame(
  title: LocalizedText,
  body: LocalizedText,
  panels: PanelInput[],
  tone?: FrameInput["tone"],
): FrameInput {
  return { title, text: body, panels, ...(tone && { tone }) };
}

/** A step-by-step visual. `legend` says in words what each mark means. */
export function trace(
  title: LocalizedText,
  legend: Partial<Record<Mark, LocalizedText>>,
  scenarios: TraceInput["scenarios"],
): TraceInput {
  return {
    type: "visual",
    component: "trace",
    title,
    legend: (Object.keys(legend) as Mark[]).flatMap((mark) => {
      const meaning = legend[mark];
      return meaning ? [{ mark, text: meaning }] : [];
    }),
    scenarios,
  };
}
