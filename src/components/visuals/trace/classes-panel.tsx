"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import type { ClassKind, Mark, Relation } from "@/domain/visual";
import { routeLinks } from "./class-links";
import { CodeName } from "./code-name";
import { MARK_BOX, MARK_LINE, MARK_SHAPE, MarkText } from "./marks";
import { PanelLabel } from "./panel-label";
import { Reserve } from "./reserve";
import type { PanelOf, PanelProps } from "./types";
import { useBoxes } from "./use-boxes";

type ClassNode = PanelOf<"classes">["nodes"][number];

/** The names UML itself uses, in both languages. */
const STEREOTYPE: Partial<Record<ClassKind, string>> = { abstract: "«abstract»", interface: "«interface»" };

const DASHED: ReadonlySet<Relation> = new Set(["implements", "depends"]);
const ARROWHEAD: Partial<Record<Relation, "triangle" | "open">> = {
  inherits: "triangle",
  implements: "triangle",
  association: "open",
  depends: "open",
};
const DIAMOND: Partial<Record<Relation, "hollow" | "filled">> = { aggregation: "hollow", composition: "filled" };

/** UML arrowheads and diamonds, in the color of the line they end. */
function Markers({ id }: { id: string }) {
  const box = { markerUnits: "userSpaceOnUse", orient: "auto-start-reverse" } as const;
  return (
    <defs>
      <marker id={`${id}-triangle`} viewBox="0 0 14 14" refX="13" refY="7" markerWidth="14" markerHeight="14" {...box}>
        <path d="M1 1 13 7 1 13z" fill="var(--surface)" stroke="context-stroke" strokeWidth={1.75} strokeLinejoin="round" />
      </marker>
      <marker id={`${id}-open`} viewBox="0 0 12 12" refX="11" refY="6" markerWidth="12" markerHeight="12" {...box}>
        <path d="M2 1 11 6 2 11" fill="none" stroke="context-stroke" strokeWidth={1.75} strokeLinejoin="round" />
      </marker>
      {(["hollow", "filled"] as const).map((kind) => (
        <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 18 10" refX="17" refY="5" markerWidth="18" markerHeight="10" {...box}>
          <path
            d="M1 5 9 1l8 4-8 4z"
            fill={kind === "filled" ? "context-stroke" : "var(--surface)"}
            stroke="context-stroke"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </marker>
      ))}
    </defs>
  );
}

function lineProps(markers: string, relation: Relation, mark?: Mark) {
  const style = MARK_LINE[mark ?? "plain"];
  const [head, diamond] = [ARROWHEAD[relation], DIAMOND[relation]];
  return {
    fill: "none",
    stroke: mark ? style.stroke : "var(--ink-muted)",
    strokeWidth: mark ? Math.min(style.width, 3) : 1.5,
    strokeDasharray: DASHED.has(relation) ? "6 4" : undefined,
    markerEnd: head && `url(#${markers}-${head})`,
    markerStart: diamond && `url(#${markers}-${diamond})`,
  };
}

function Members({ items }: { items: ClassNode["fields"] }) {
  return items.length === 0 ? null : (
    <ul className="space-y-0.5 border-t border-line-strong px-0.5 py-1 sm:px-1">
      {items.map((item) => (
        <li
          key={item.text}
          className={`px-0.5 wrap-anywhere sm:px-1 ${item.mark ? `rounded border-2 ${MARK_BOX[item.mark]}` : "border-2 border-transparent"}`}
        >
          <CodeName>{item.text}</CodeName>
          <MarkText mark={item.mark} />
        </li>
      ))}
    </ul>
  );
}

function ClassBox({ node }: { node: ClassNode }) {
  const style = MARK_SHAPE[node.mark ?? "plain"];
  return (
    <div
      className="overflow-hidden rounded-md border-2 bg-surface font-mono text-[0.6875rem] leading-4 transition-colors duration-300 sm:text-xs"
      style={{ borderColor: style.stroke, borderStyle: style.dash ? "dashed" : "solid" }}
    >
      <div className="px-0.5 py-1.5 text-center sm:px-1.5 transition-colors duration-300" style={{ background: style.fill, color: style.text }}>
        {STEREOTYPE[node.type] && <p>{STEREOTYPE[node.type]}</p>}
        <p className={`font-semibold wrap-anywhere sm:text-[0.8125rem] ${node.type === "object" ? "underline underline-offset-2" : ""}`}>
          <CodeName>{node.name}</CodeName>
          <MarkText mark={node.mark} />
        </p>
      </div>
      <Members items={node.fields} />
      <Members items={node.methods} />
    </div>
  );
}

const room = (node: ClassNode) =>
  [...node.fields, ...node.methods].reduce((sum, item) => sum + 20 + item.text.length, node.name.length);

const placeOf = ({ id, col, row }: ClassNode) => `${id}@${col},${row}`;

/** Every class of the scenario in its tallest version at each place it takes, so boxes do not jump between frames. */
function largestOf(peers: PanelOf<"classes">[]): ClassNode[] {
  const byPlace = new Map<string, ClassNode>();
  for (const node of peers.flatMap((peer) => peer.nodes)) {
    const known = byPlace.get(placeOf(node));
    if (!known || room(node) > room(known)) byPlace.set(placeOf(node), node);
  }
  return [...byPlace.values()];
}

export function ClassesPanel({ panel, peers, t }: PanelProps<"classes">) {
  const markers = useId();
  const all = largestOf(peers);
  const nodeAt = new Map(panel.nodes.map((node) => [placeOf(node), node]));
  const nameOf = (id: string) => panel.nodes.find((node) => node.id === id)?.name ?? id;
  const [ref, layout] = useBoxes(JSON.stringify(panel.nodes));
  const columns = Math.max(...all.map((node) => node.col)) + 1;
  const relations = [...new Set(peers.flatMap((peer) => peer.links.map((link) => link.relation)))];
  const routes = layout ? routeLinks(panel.nodes, panel.links, layout.boxes, layout.width) : [];

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <div
        ref={ref}
        role="group"
        aria-label={panel.label}
        className="relative mx-auto grid gap-y-12"
        // Two tracks for each column, so a box can also stand halfway between two columns.
        style={{ gridTemplateColumns: `repeat(${columns * 2}, minmax(0, 1fr))`, maxWidth: `${columns * 15}rem` }}
      >
        {all.map((largest) => {
          const node = nodeAt.get(placeOf(largest));
          return (
            <div
              key={placeOf(largest)}
              className="min-w-0 px-2 sm:px-7"
              style={{ gridColumn: `${largest.col * 2 + 1} / span 2`, gridRow: largest.row + 1 }}
            >
              <Reserve className="items-start" tallest={<ClassBox node={largest} />}>
                {node && (
                  <div data-box={node.id}>
                    <ClassBox node={node} />
                  </div>
                )}
              </Reserve>
            </div>
          );
        })}
        {layout && (
          <svg aria-hidden="true" width={layout.width} height={layout.height} className="pointer-events-none absolute inset-0">
            <Markers id={markers} />
            {routes.map(({ link, path, label }) => (
              <m.g key={`${link.from}-${link.to}-${link.relation}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
                <path d={path} {...lineProps(markers, link.relation, link.mark)} />
                {link.label && (
                  <text
                    x={label.x}
                    y={label.y}
                    textAnchor={label.anchor}
                    fontSize={12}
                    fontWeight={600}
                    fill="var(--ink)"
                    stroke="var(--surface)"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {link.label}
                  </text>
                )}
              </m.g>
            ))}
          </svg>
        )}
      </div>
      {panel.links.length > 0 && (
        <ul className="sr-only">
          {panel.links.map((link) => (
            <li key={`${link.from}-${link.to}-${link.relation}`}>
              {nameOf(link.from)} → {nameOf(link.to)}: {t.relations[link.relation]} {link.label}
              <MarkText mark={link.mark} />
            </li>
          ))}
        </ul>
      )}
      {relations.length > 0 && (
        <ul aria-label={t.lines} className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          {relations.map((relation) => (
            <li key={relation} className="flex items-center gap-2">
              <svg aria-hidden="true" width={44} height={16}>
                <path d="M1 8H42" {...lineProps(markers, relation)} />
              </svg>
              {t.relations[relation]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
