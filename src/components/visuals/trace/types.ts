import type { VisualOf } from "@/domain/answer";
import type { Dictionary } from "@/i18n";

export type Trace = VisualOf<"trace">;
export type Scenario = Trace["scenarios"][number];
export type Frame = Scenario["frames"][number];
export type Panel = Frame["panels"][number];
export type PanelOf<K extends Panel["kind"]> = Extract<Panel, { kind: K }>;
export type Cell = PanelOf<"array">["cells"][number];

export interface PanelProps<K extends Panel["kind"]> {
  panel: PanelOf<K>;
  /** The same panel in every frame. Used to reserve room, so nothing jumps between steps. */
  peers: PanelOf<K>[];
  t: Dictionary["player"];
}
