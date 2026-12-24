"use client";

import { hierarchy, tree } from "d3-hierarchy";
import { MARK_LINE, MARK_SHAPE, useDescribe } from "./marks";
import { PanelLabel } from "./panel-label";
import type { PanelOf, PanelProps } from "./types";

type TreeNode = PanelOf<"tree">["nodes"][number];

interface Branch {
  /** Null for the empty place beside an only child. It keeps that child leaning to its own side. */
  node: TreeNode | null;
  children: Branch[];
}

function grow(node: TreeNode, childrenOf: Map<string | null, TreeNode[]>): Branch {
  const own = childrenOf.get(node.id) ?? [];
  if (!own.some((child) => child.side)) return { node, children: own.map((child) => grow(child, childrenOf)) };
  const children = (["left", "right"] as const).map((side) => {
    const child = own.find((item) => item.side === side);
    return child ? grow(child, childrenOf) : { node: null, children: [] };
  });
  return { node, children };
}

/** How many levels lie below the root. */
function depthOf({ nodes }: PanelOf<"tree">): number {
  const parentOf = new Map(nodes.map((node) => [node.id, node.parent]));
  const levels = (id: string): number => {
    const parent = parentOf.get(id);
    return parent ? 1 + levels(parent) : 0;
  };
  return Math.max(0, ...nodes.map((node) => levels(node.id)));
}

const LEVEL = 66;
const BOX = 34;

export function TreePanel({ panel, peers }: PanelProps<"tree">) {
  const describe = useDescribe();
  const longest = Math.max(...peers.flatMap((peer) => peer.nodes.map((node) => Math.max(node.value.length * 9.5, (node.note?.length ?? 0) * 6.5))));
  const boxWidth = Math.max(BOX, Math.max(...panel.nodes.map((node) => node.value.length)) * 9.5 + 12);
  const childrenOf = Map.groupBy(panel.nodes, (node) => node.parent);
  const root = childrenOf.get(null)?.[0];
  if (!root) return null;

  const layout = tree<Branch>().nodeSize([Math.max(boxWidth, longest) + 10, LEVEL]).separation(() => 1);
  const all = layout(hierarchy(grow(root, childrenOf))).descendants();
  const points = all.flatMap((point) => (point.data.node ? [{ x: point.x, y: point.y, node: point.data.node, parent: point.parent }] : []));
  const half = Math.max(boxWidth, longest) / 2 + 4;
  const minX = Math.min(...points.map((point) => point.x)) - half;
  const maxX = Math.max(...points.map((point) => point.x)) + half;
  const height = Math.max(...peers.map(depthOf)) * LEVEL + BOX + 26;
  const width = maxX - minX;
  const summary = panel.nodes
    .map((node) => {
      const parent = panel.nodes.find((item) => item.id === node.parent);
      return describe(parent ? `${parent.value} → ${node.value}` : node.value, node.mark, node.note);
    })
    .join("; ");

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      <svg role="img" aria-label={summary} viewBox={`${minX} -4 ${width} ${height}`} className="mx-auto w-full" style={{ maxWidth: width * 1.2 }}>
        {points.map(
          ({ x, y, node, parent }) =>
            parent && (
              <line
                key={node.id}
                x1={parent.x}
                y1={parent.y + BOX / 2}
                x2={x}
                y2={y + BOX / 2}
                stroke={MARK_LINE[node.mark === "muted" ? "muted" : "plain"].stroke}
                strokeWidth={2}
                strokeDasharray={node.mark === "muted" ? "4 4" : undefined}
              />
            ),
        )}
        {points.map(({ x, y, node }) => {
          const style = MARK_SHAPE[node.mark ?? "plain"];
          return (
            <g key={node.id}>
              <rect
                x={x - boxWidth / 2}
                y={y}
                width={boxWidth}
                height={BOX}
                rx={BOX / 2}
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={style.width}
                strokeDasharray={style.dash}
                className="transition-colors duration-300"
              />
              <text x={x} y={y + BOX / 2 + 5} textAnchor="middle" fontSize={15} fontWeight={600} fill={style.text} className="font-mono">
                {node.value}
              </text>
              {node.note && (
                <text x={x} y={y + BOX + 14} textAnchor="middle" fontSize={11.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke">
                  {node.note}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
