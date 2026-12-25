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

type ClassNode = Panel<"classes">["nodes"][number];
type ClassLink = NonNullable<Panel<"classes">["links"]>[number];
type ObjectsSpec = Omit<Panel<"objects">, "kind">;
/** Ids that carry each mark, such as `{ active: ["circle"], done: ["circle>shape"] }`. */
export type NamedMarks = Partial<Record<Mark, readonly string[]>>;

function marked<T extends object>(item: T, marks: NamedMarks, key: string): T & { mark?: Mark } {
  const mark = (Object.keys(marks) as Mark[]).findLast((name) => marks[name]?.includes(key));
  return mark ? { ...item, mark } : item;
}

const labelKey = (label: Label) => (typeof label === "string" ? label : label.en);

export interface ClassSpec extends Omit<ClassNode, "id" | "fields" | "methods" | "col" | "row"> {
  /** Column and row. Half columns are allowed. */
  at: readonly [col: number, row: number];
  fields?: readonly Label[];
  methods?: readonly Label[];
}

/** Classes by id. Describe them once, then pick the ones each frame shows. */
export type ClassSpecs = Record<string, ClassSpec>;

/**
 * A UML class diagram. A link is `"circle implements shape"`, with an optional label after a colon,
 * such as `"order composition line: 1..*"`. Marks name a class (`circle`), a member (`circle.area()`)
 * or a link (`circle>shape`).
 */
export function classes(specs: ClassSpecs, links: readonly string[], marks: NamedMarks = {}, label?: Label): Panel<"classes"> {
  const members = (id: string, items: readonly Label[] = []) =>
    items.map((item) => marked({ text: item }, marks, `${id}.${labelKey(item)}`));
  return {
    kind: "classes",
    ...(label && { label }),
    nodes: Object.entries(specs).map(([id, { at: [col, row], fields, methods, ...rest }]) =>
      marked({ ...rest, id, col, row, fields: members(id, fields), methods: members(id, methods) }, marks, id),
    ),
    links: links.map((link) => {
      const [path, note] = link.split(": ");
      const [from, relation, to] = path.split(" ");
      return marked(
        { from, to, relation: relation as ClassLink["relation"], ...(note && { label: note }) },
        marks,
        `${from}>${to}`,
      );
    }),
  };
}

/** Variables and the objects they refer to. Marks name a variable (`a`), an object (`order1`) or a field (`order1.items`). */
export function objects(spec: ObjectsSpec, marks: NamedMarks = {}): Panel<"objects"> {
  return {
    ...spec,
    kind: "objects",
    variables: spec.variables.map((variable) => marked(variable, marks, labelKey(variable.name))),
    objects: spec.objects.map((object) =>
      marked(
        { ...object, fields: object.fields?.map((field) => marked(field, marks, `${object.id}.${labelKey(field.name)}`)) },
        marks,
        object.id,
      ),
    ),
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
