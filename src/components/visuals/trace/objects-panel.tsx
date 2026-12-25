"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import type { Mark } from "@/domain/visual";
import { CodeName } from "./code-name";
import { MARK_BOX, MARK_LINE, MARK_SHAPE, MarkText } from "./marks";
import { PanelLabel } from "./panel-label";
import { Reserve } from "./reserve";
import type { PanelOf, PanelProps } from "./types";
import { middleY, useBoxes, type Box } from "./use-boxes";

type Objects = PanelOf<"objects">;
type StoredObject = Objects["objects"][number];
type Slot = Objects["variables"][number];

/** Room on the right for references from one object to another. */
const GUTTER = 34;
const HEADER = 16;

function SlotRow({ slot, box, typeOf }: { slot: Slot; box?: string; typeOf: (id: string) => string }) {
  return (
    <li
      data-box={box}
      className={`flex flex-wrap items-baseline justify-between gap-x-1.5 rounded border-2 px-1 py-0.5 sm:px-1.5 transition-colors duration-300 ${slot.mark ? MARK_BOX[slot.mark] : "border-transparent"}`}
    >
      <span className="max-w-full wrap-anywhere">
        <CodeName>{slot.name}</CodeName>
      </span>
      <span className="ms-auto max-w-full text-end font-semibold wrap-anywhere">
        {slot.to === null && "null"}
        {slot.to && (
          <>
            <span aria-hidden="true">●</span>
            <span className="sr-only">→ {typeOf(slot.to)}</span>
          </>
        )}
        {slot.value && <CodeName>{slot.value}</CodeName>}
        <MarkText mark={slot.mark} />
      </span>
    </li>
  );
}

function ObjectBox({ object, live, typeOf }: { object: StoredObject; live: boolean; typeOf: (id: string) => string }) {
  const style = MARK_SHAPE[object.mark ?? "plain"];
  return (
    <div>
      <div
        data-box={live ? object.id : undefined}
        className="overflow-hidden rounded-md border-2 bg-surface transition-colors duration-300"
        style={{ borderColor: style.stroke, borderStyle: style.dash ? "dashed" : "solid" }}
      >
        <p className="px-2 py-1 font-semibold wrap-anywhere transition-colors duration-300" style={{ background: style.fill, color: style.text }}>
          <CodeName>{object.type}</CodeName>
          <MarkText mark={object.mark} />
        </p>
        {object.fields.length > 0 && (
          <ul className="border-t border-line-strong p-1">
            {object.fields.map((field, index) => (
              <SlotRow key={field.name} slot={field} box={live ? `${object.id}.${index}` : undefined} typeOf={typeOf} />
            ))}
          </ul>
        )}
      </div>
      {object.note && <p className="mt-1 font-sans text-xs text-muted">{object.note}</p>}
    </div>
  );
}

const room = (object: StoredObject) =>
  object.fields.reduce((sum, field) => sum + 20 + field.name.length + (field.value?.length ?? 0), (object.note?.length ?? 0) / 2);

/** Every object of the scenario in its tallest version, so objects keep their place between frames. */
function largestOf(peers: Objects[]): StoredObject[] {
  const byId = new Map<string, StoredObject>();
  for (const object of peers.flatMap((peer) => peer.objects)) {
    const known = byId.get(object.id);
    if (!known || room(object) > room(known)) byId.set(object.id, object);
  }
  return [...byId.values()];
}

interface Reference {
  key: string;
  path: string;
  mark?: Mark;
}

function references(panel: Objects, boxes: ReadonlyMap<string, Box>): Reference[] {
  const fromNames = panel.variables.flatMap((variable, index): Reference[] => {
    const [start, end] = [boxes.get(`$${index}`), variable.to ? boxes.get(variable.to) : undefined];
    if (!start || !end) return [];
    const [x1, y1, x2, y2] = [start.right, middleY(start), end.left - 2, end.top + HEADER];
    const reach = (x2 - x1) / 2;
    return [{ key: variable.name, mark: variable.mark, path: `M${x1} ${y1}C${x1 + reach} ${y1} ${x2 - reach} ${y2} ${x2} ${y2}` }];
  });
  const fields = panel.objects.flatMap((object) =>
    object.fields.map((field, index) => ({ field, start: boxes.get(`${object.id}.${index}`), key: `${object.id}.${field.name}` })),
  );
  const fromFields = fields
    .filter(({ field }) => field.to)
    .flatMap(({ field, start, key }, order): Reference[] => {
      const end = field.to ? boxes.get(field.to) : undefined;
      if (!start || !end) return [];
      const [x1, y1, x2, y2] = [start.right, middleY(start), end.right + 2, end.top + HEADER];
      // Each reference bulges a little further than the last, so several can be told apart.
      const bulge = end.right + 14 + (order % 3) * 9;
      return [{ key, mark: field.mark, path: `M${x1} ${y1}C${bulge + 8} ${y1} ${bulge + 8} ${y2} ${x2} ${y2}` }];
    });
  return [...fromNames, ...fromFields];
}

/** Names on the left, objects in memory on the right, and arrows for references. */
export function ObjectsPanel({ panel, peers }: PanelProps<"objects">) {
  const arrow = useId();
  const all = largestOf(peers);
  const objectOf = new Map(panel.objects.map((object) => [object.id, object]));
  const typeOf = (id: string) => objectOf.get(id)?.type ?? id;
  const [ref, layout] = useBoxes(JSON.stringify([panel.variables, panel.objects]));
  const most = peers.reduce((best, peer) => (peer.variables.length > best.variables.length ? peer : best));
  const names = (variables: Slot[], live: boolean) => (
    <ul className="space-y-2">
      {variables.map((variable, index) => (
        <SlotRow
          key={variable.name}
          slot={variable}
          box={live ? `$${index}` : undefined}
          typeOf={typeOf}
        />
      ))}
    </ul>
  );

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <div
        ref={ref}
        role="group"
        aria-label={panel.label}
        className="relative grid max-w-xl grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-7 font-mono text-xs leading-5 sm:gap-x-16 sm:text-[0.8125rem]"
        style={{ paddingRight: GUTTER }}
      >
        <div className="rounded-md border border-dashed border-line-strong p-1 text-[0.6875rem] leading-5 sm:p-1.5 sm:text-[0.8125rem]">
          <Reserve className="items-start" tallest={names(most.variables, false)}>
            {names(panel.variables, true)}
          </Reserve>
        </div>
        <div className="space-y-4">
          {all.map((largest) => {
            const object = objectOf.get(largest.id);
            return (
              <Reserve key={largest.id} className="items-start" tallest={<ObjectBox object={largest} live={false} typeOf={typeOf} />}>
                {object && <ObjectBox object={object} live typeOf={typeOf} />}
              </Reserve>
            );
          })}
        </div>
        {layout && (
          <svg aria-hidden="true" width={layout.width} height={layout.height} className="pointer-events-none absolute inset-0">
            <defs>
              <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0.5 8 4 0 7.5z" fill="context-stroke" />
              </marker>
            </defs>
            {references(panel, layout.boxes).map(({ key, path, mark }) => {
              const style = MARK_LINE[mark ?? "plain"];
              return (
                <m.path
                  key={`${key}-${path}`}
                  d={path}
                  fill="none"
                  stroke={mark ? style.stroke : "var(--ink-muted)"}
                  strokeWidth={Math.min(style.width, 3)}
                  strokeDasharray={style.dash}
                  markerEnd={`url(#${arrow})`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35 }}
                />
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}
