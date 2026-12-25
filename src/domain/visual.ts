import { z } from "zod";
import { localizedTextSchema as text } from "./localized";
import { slugSchema as slug } from "./question";

/*
 * A visual is configuration only. It names a React component and gives it data,
 * so nothing that could run as code or markup is ever stored with an answer.
 */

/** Text that is either the same in both languages, such as "42" or "low", or written in each. */
const label = z.union([z.string().min(1), text]);
const cellValue = z.union([z.string(), text]);

export const MARKS = ["active", "window", "done", "muted", "warn"] as const;
export type Mark = (typeof MARKS)[number];
const mark = z.enum(MARKS).optional();

const cell = z.strictObject({
  value: cellValue,
  mark,
  /** Give moving cells a stable id, and they slide to their new place. */
  id: z.string().optional(),
  /** Small text under the cell. */
  note: label.optional(),
});

const arrayPanel = z.strictObject({
  kind: z.literal("array"),
  label: label.optional(),
  cells: z.array(cell).max(16),
  /** Bars show the size of each number. Cells show text. */
  view: z.enum(["cells", "bars"]).default("cells"),
  showIndex: z.boolean().default(true),
  pointers: z.array(z.strictObject({ at: z.number().int().min(0), label })).default([]),
});

const stackPanel = z.strictObject({
  kind: z.literal("stack"),
  label,
  /** Bottom first, top last. */
  items: z.array(cell).max(8),
});

const queuePanel = z.strictObject({
  kind: z.literal("queue"),
  label,
  /** Front first, back last. */
  items: z.array(cell).max(10),
});

const mapPanel = z.strictObject({
  kind: z.literal("map"),
  label,
  entries: z.array(z.strictObject({ key: label, value: label, mark })).max(12),
});

const varsPanel = z.strictObject({
  kind: z.literal("vars"),
  items: z.array(z.strictObject({ name: label, value: label, mark })).min(1).max(6),
});

const gridPanel = z.strictObject({
  kind: z.literal("grid"),
  label: label.optional(),
  /** Rows may differ in length, for example to draw hash buckets. */
  rows: z.array(z.array(cell).max(12)).min(1).max(10),
  rowLabels: z.array(label).optional(),
  columnLabels: z.array(label).optional(),
});

const intervalsPanel = z.strictObject({
  kind: z.literal("intervals"),
  label: label.optional(),
  min: z.number(),
  max: z.number(),
  items: z
    .array(z.strictObject({ start: z.number(), end: z.number(), label: label.optional(), mark }))
    .min(1)
    .max(10),
  /** A vertical line, such as the end of the last accepted meeting. */
  marker: z.strictObject({ at: z.number(), label }).optional(),
});

const listPanel = z
  .strictObject({
    kind: z.literal("linked-list"),
    label: label.optional(),
    /** Nodes stay in this order on screen. Only the links and marks change. */
    nodes: z.array(z.strictObject({ id: slug, value: label, mark })).min(1).max(8),
    /** `to: null` draws a link to null. */
    links: z.array(z.strictObject({ from: slug, to: slug.nullable(), mark })).default([]),
    pointers: z.array(z.strictObject({ at: slug.nullable(), label })).default([]),
  })
  .superRefine((panel, ctx) => {
    const ids = new Set(panel.nodes.map((node) => node.id));
    const used = [
      ...panel.links.flatMap((link) => [link.from, link.to]),
      ...panel.pointers.map((pointer) => pointer.at),
    ];
    checkIds(ids, used, ctx);
  });

const treePanel = z
  .strictObject({
    kind: z.literal("tree"),
    label: label.optional(),
    nodes: z
      .array(
        z.strictObject({
          id: slug,
          value: label,
          parent: slug.nullable(),
          /** Needed in binary trees, where an only child still leans left or right. */
          side: z.enum(["left", "right"]).optional(),
          mark,
          note: label.optional(),
        }),
      )
      .min(1)
      .max(31),
  })
  .superRefine((panel, ctx) => {
    const ids = new Set(panel.nodes.map((node) => node.id));
    checkIds(ids, panel.nodes.map((node) => node.parent), ctx);
    if (panel.nodes.filter((node) => node.parent === null).length !== 1) {
      ctx.addIssue({ code: "custom", message: "A tree needs exactly one root" });
    }
  });

const graphPanel = z
  .strictObject({
    kind: z.literal("graph"),
    label: label.optional(),
    directed: z.boolean().default(false),
    /** Coordinates run from 0 to 100 in both directions. */
    nodes: z
      .array(
        z.strictObject({
          id: slug,
          value: label,
          x: z.number().min(0).max(100),
          y: z.number().min(0).max(100),
          mark,
          note: label.optional(),
        }),
      )
      .min(2)
      .max(14),
    edges: z.array(z.strictObject({ from: slug, to: slug, label: label.optional(), mark })),
  })
  .superRefine((panel, ctx) => {
    const ids = new Set(panel.nodes.map((node) => node.id));
    checkIds(ids, panel.edges.flatMap((edge) => [edge.from, edge.to]), ctx);
  });

export const CLASS_KINDS = ["class", "abstract", "interface", "object"] as const;
export type ClassKind = (typeof CLASS_KINDS)[number];

/** Relations between classes, drawn with the usual UML lines and arrowheads. */
export const RELATIONS = ["inherits", "implements", "association", "aggregation", "composition", "depends"] as const;
export type Relation = (typeof RELATIONS)[number];

const member = z.strictObject({ text: label, mark });
/** A label between two boxes that stand side by side has room for a multiplicity, such as "0..*". */
const NARROW_LABEL = 4;

const classesPanel = z
  .strictObject({
    kind: z.literal("classes"),
    label: label.optional(),
    nodes: z
      .array(
        z.strictObject({
          id: slug,
          name: label,
          type: z.enum(CLASS_KINDS).default("class"),
          fields: z.array(member).max(5).default([]),
          methods: z.array(member).max(5).default([]),
          /** Half steps center a parent above two children. */
          col: z.number().multipleOf(0.5).min(0).max(2),
          row: z.number().int().min(0).max(3),
          mark,
        }),
      )
      .min(1)
      .max(9),
    /** Read as "from inherits to", "from owns to" and so on. */
    links: z
      .array(z.strictObject({ from: slug, to: slug, relation: z.enum(RELATIONS), label: label.optional(), mark }))
      .default([]),
  })
  .superRefine((panel, ctx) => {
    const byId = new Map(panel.nodes.map((node) => [node.id, node]));
    checkIds(new Set(byId.keys()), panel.links.flatMap((link) => [link.from, link.to]), ctx);
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    panel.nodes.forEach((node, index) => {
      const taken = panel.nodes.slice(0, index).some((other) => other.row === node.row && Math.abs(other.col - node.col) < 1);
      if (taken) fail(`"${node.id}" overlaps another class`);
    });
    for (const link of panel.links) {
      const [from, to] = [byId.get(link.from), byId.get(link.to)];
      if (!from || !to) continue;
      if (from === to) fail(`"${link.from}" links to itself`);
      const [upper, lower] = from.row <= to.row ? [from, to] : [to, from];
      const between = (node: typeof from) =>
        upper.row === lower.row
          ? node.row === upper.row && node.col > Math.min(from.col, to.col) && node.col < Math.max(from.col, to.col)
          : node.row > upper.row && node.row < lower.row && Math.abs(node.col - lower.col) < 1;
      if (panel.nodes.some(between)) fail(`A class stands in the way of ${link.from} -> ${link.to}`);
      const words = link.label === undefined || typeof link.label === "string" ? [link.label ?? ""] : Object.values(link.label);
      if (upper.row === lower.row && words.some((word) => word.length > NARROW_LABEL)) {
        fail(`The label of ${link.from} -> ${link.to} is too long for boxes in one row`);
      }
    }
  });

/** What a name holds: a plain `value`, a reference `to` an object, or `to: null`. */
const slot = z.strictObject({ name: label, value: label.optional(), to: slug.nullable().optional(), mark });

const objectsPanel = z
  .strictObject({
    kind: z.literal("objects"),
    label: label.optional(),
    /** Names on the left: variables, parameters, fields of the caller. */
    variables: z.array(slot).max(6),
    /** Objects in memory on the right. They keep this order in every frame. */
    objects: z
      .array(
        z.strictObject({ id: slug, type: label, fields: z.array(slot).max(6).default([]), mark, note: label.optional() }),
      )
      .max(5),
  })
  .superRefine((panel, ctx) => {
    const slots = [...panel.variables, ...panel.objects.flatMap((object) => object.fields)];
    checkIds(new Set(panel.objects.map((object) => object.id)), slots.map((entry) => entry.to ?? null), ctx);
    for (const entry of slots) {
      if ((entry.value === undefined) === (entry.to === undefined)) {
        ctx.addIssue({ code: "custom", message: "A name holds either a value or a reference" });
      }
    }
  });

function checkIds(known: Set<string>, used: (string | null)[], ctx: z.RefinementCtx) {
  for (const id of new Set(used)) {
    if (id !== null && !known.has(id)) ctx.addIssue({ code: "custom", message: `Unknown node: ${id}` });
  }
}

const panelSchema = z.discriminatedUnion("kind", [
  arrayPanel,
  stackPanel,
  queuePanel,
  mapPanel,
  varsPanel,
  gridPanel,
  intervalsPanel,
  listPanel,
  treePanel,
  graphPanel,
  classesPanel,
  objectsPanel,
]);

const frameSchema = z.strictObject({
  title: text,
  text,
  tone: z.enum(["normal", "success", "error"]).default("normal"),
  panels: z.array(panelSchema).min(1).max(4),
});

/** Collects every `mark` used anywhere inside a value. */
function marksIn(value: unknown): Mark[] {
  if (Array.isArray(value)) return value.flatMap(marksIn);
  if (value === null || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, entry]) =>
    key === "mark" && entry !== undefined ? [entry as Mark] : marksIn(entry),
  );
}

const traceVisual = z
  .strictObject({
    type: z.literal("visual"),
    component: z.literal("trace"),
    title: text,
    /** Says in words what every mark means here. */
    legend: z.array(z.strictObject({ mark: z.enum(MARKS), text })).default([]),
    scenarios: z
      .array(z.strictObject({ id: slug, label: text, frames: z.array(frameSchema).min(2).max(24) }))
      .min(1)
      .max(4),
  })
  .superRefine((trace, ctx) => {
    const explained = new Set(trace.legend.map((entry) => entry.mark));
    for (const used of new Set(marksIn(trace.scenarios))) {
      if (!explained.has(used)) ctx.addIssue({ code: "custom", message: `Legend is missing "${used}"` });
    }
    for (const scenario of trace.scenarios) {
      const shape = (frame: (typeof scenario.frames)[number]) => frame.panels.map((panel) => panel.kind).join();
      if (new Set(scenario.frames.map(shape)).size > 1) {
        ctx.addIssue({ code: "custom", message: `Frames of "${scenario.id}" must keep the same panels` });
      }
    }
  });

export const GROWTH_CURVES = ["logarithmic", "linear", "linearithmic", "quadratic"] as const;
export type GrowthCurve = (typeof GROWTH_CURVES)[number];

const growthVisual = z.strictObject({
  type: z.literal("visual"),
  component: z.literal("growth-chart"),
  title: text,
  caption: text,
  curves: z.array(z.enum(GROWTH_CURVES)).min(2),
  /** "shape" compares curves for small n. "budget" compares running times for large n. */
  view: z.enum(["shape", "budget"]),
});

const flowStep = z.strictObject({
  title: text,
  text,
  /** Nodes lit during this step. */
  nodes: z.array(slug).min(1),
  /** Hops travelled during this step, in order. */
  hops: z.array(z.strictObject({ from: slug, to: slug })).default([]),
  /** A short literal shown next to the step, such as an HTTP line. */
  payload: z.string().optional(),
  tone: z.enum(["normal", "success", "error"]).default("normal"),
});

const flowVisual = z
  .strictObject({
    type: z.literal("visual"),
    component: z.literal("flow"),
    title: text,
    nodes: z
      .array(
        z.strictObject({
          id: slug,
          label: text,
          detail: text,
          col: z.number().int().min(0).max(5),
          row: z.number().int().min(0).max(3),
        }),
      )
      .min(2),
    edges: z.array(z.strictObject({ from: slug, to: slug, label: text.optional() })),
    scenarios: z
      .array(z.strictObject({ id: slug, label: text, steps: z.array(flowStep).min(2) }))
      .min(1),
  })
  .superRefine((flow, ctx) => {
    const steps = flow.scenarios.flatMap((scenario) => scenario.steps);
    const ends = (link: { from: string; to: string }) => [link.from, link.to];
    checkIds(
      new Set(flow.nodes.map((node) => node.id)),
      [...flow.edges.flatMap(ends), ...steps.flatMap((step) => [...step.nodes, ...step.hops.flatMap(ends)])],
      ctx,
    );
  });

/** Simulations the reader operates freely, each with its own React component. */
export const SIMULATION_IDS = [
  "binary-search",
  "bracket-stack",
  "payment-dispatch",
  "class-explosion",
  "base62-encoder",
  "retry-timeline",
  "sql-joins",
  "document-model",
  "jwt-inspector",
  "token-bucket",
  "idempotency-lab",
  "release-rollback",
] as const;
export type SimulationId = (typeof SIMULATION_IDS)[number];

const simulationVisual = z.strictObject({
  type: z.literal("visual"),
  component: z.literal("simulation"),
  id: z.enum(SIMULATION_IDS),
  caption: text,
});

export const visualSchema = z.discriminatedUnion("component", [
  traceVisual,
  growthVisual,
  flowVisual,
  simulationVisual,
]);

export type VisualInput = z.input<typeof visualSchema>;
export type TraceInput = Extract<VisualInput, { component: "trace" }>;
export type FrameInput = TraceInput["scenarios"][number]["frames"][number];
export type PanelInput = FrameInput["panels"][number];
