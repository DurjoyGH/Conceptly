"use client";

import * as m from "motion/react-m";
import { useId } from "react";
import { MARK_LINE, MARK_SHAPE, useDescribe } from "./marks";
import { PanelLabel } from "./panel-label";
import type { PanelOf, PanelProps } from "./types";

type List = PanelOf<"linked-list">;
type Link = List["links"][number];

const NODE = 44;
const GAP = 30;
const STEP = NODE + GAP;
const TOP = 40;
const MIDDLE = TOP + NODE / 2;
const left = (index: number) => GAP + index * STEP;

/** Straight arrows between neighbours, curves underneath for longer jumps, a short stub for null. */
function linkPath(from: number, to: number | null, count: number, twoWay: boolean): string {
  if (to === null) {
    if (from === count - 1) return `M${left(from) + NODE} ${MIDDLE}h14`;
    if (from === 0) return `M${left(0)} ${MIDDLE}h-14`;
    return `M${left(from) + NODE / 2} ${TOP + NODE}v16`;
  }
  if (to === from + 1) return `M${left(from) + NODE} ${MIDDLE - (twoWay ? 7 : 0)}h${GAP - 5}`;
  if (to === from - 1) return `M${left(from)} ${MIDDLE + (twoWay ? 7 : 0)}h${-(GAP - 5)}`;
  if (to === from) {
    const x = left(from);
    return `M${x + NODE - 10} ${TOP + NODE}v18q0 8 -8 8h-8q-8 0 -8 -8v-13`;
  }
  const start = left(from) + NODE / 2;
  const end = left(to) + NODE / 2;
  const depth = TOP + NODE + 34;
  return `M${start} ${TOP + NODE}C${start} ${depth} ${end} ${depth} ${end} ${TOP + NODE + 5}`;
}

export function LinkedListPanel({ panel, peers }: PanelProps<"linked-list">) {
  const arrow = useId();
  const describe = useDescribe();
  const count = panel.nodes.length;
  const order = new Map(panel.nodes.map((node, index) => [node.id, index]));
  const at = (id: string) => order.get(id) ?? 0;
  const valueOf = (id: string | null) => (id === null ? "null" : panel.nodes[at(id)].value);
  const isTwoWay = (link: Link) => panel.links.some((other) => other.from === link.to && other.to === link.from && other !== link);
  // Sized for the longest version of the list, so nodes keep their size when the list grows.
  const width = Math.max(...peers.map((peer) => peer.nodes.length)) * STEP + GAP;
  const height = TOP + NODE + 34;
  const onNull = panel.pointers.filter((pointer) => pointer.at === null);
  const summary = [
    ...panel.links.map((link) => describe(`${valueOf(link.from)} → ${valueOf(link.to)}`, link.mark)),
    ...panel.nodes.filter((node) => node.mark).map((node) => describe(node.value, node.mark)),
    ...panel.pointers.map((pointer) => `${pointer.label} = ${valueOf(pointer.at)}`),
  ].join("; ");

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <svg role="img" aria-label={summary} viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxWidth: width * 1.15 }}>
        <defs>
          <marker id={arrow} viewBox="0 0 8 8" refX="5" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0.5 8 4 0 7.5z" fill="context-stroke" />
          </marker>
        </defs>
        {panel.links.map((link) => {
          const style = MARK_LINE[link.mark ?? "plain"];
          const from = at(link.from);
          const to = link.to === null ? null : at(link.to);
          return (
            <m.path
              key={`${link.from}-${link.to}`}
              d={linkPath(from, to, count, isTwoWay(link))}
              fill="none"
              stroke={style.stroke}
              strokeWidth={Math.min(style.width, 3)}
              strokeDasharray={style.dash}
              markerEnd={to === null ? undefined : `url(#${arrow})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            />
          );
        })}
        {panel.links
          .filter((link) => link.to === null)
          .map((link) => {
            const index = at(link.from);
            const [x, y] =
              index === count - 1
                ? [left(index) + NODE + 16, MIDDLE]
                : index === 0
                  ? [left(0) - 16, MIDDLE]
                  : [left(index) + NODE / 2, TOP + NODE + 24];
            return (
              <text key={link.from} x={x} y={y + 5} textAnchor="middle" fontSize={16} fill="var(--ink-muted)">
                ∅
              </text>
            );
          })}
        {panel.nodes.map((node, index) => {
          const style = MARK_SHAPE[node.mark ?? "plain"];
          const names = panel.pointers.filter((pointer) => pointer.at === node.id).map((pointer) => pointer.label);
          return (
            <g key={node.id}>
              <rect
                x={left(index)}
                y={TOP}
                width={NODE}
                height={NODE}
                rx={8}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                className="transition-colors duration-300"
              />
              <text
                x={left(index) + NODE / 2}
                y={MIDDLE + 5}
                textAnchor="middle"
                fontSize={node.value.length > 3 ? 12 : 16}
                fontWeight={600}
                fill={style.text}
                className="font-mono"
              >
                {node.value}
              </text>
              {names.map((name, row) => (
                <text
                  key={name}
                  x={left(index) + NODE / 2}
                  y={TOP - 8 - row * 14}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={600}
                  fill="var(--brand-text)"
                >
                  {name}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <p className="min-h-5 font-mono text-xs leading-5 text-muted">
        {onNull.map((pointer) => `${pointer.label} = null`).join(", ")}
      </p>
    </div>
  );
}
