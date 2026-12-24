"use client";

import "@xyflow/react/dist/base.css";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getStraightPath,
  Handle,
  Position,
  ReactFlow,
  useInternalNode,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { useEffect, useRef, useState } from "react";
import type { VisualOf } from "@/domain/answer";

type Flow = VisualOf<"flow">;
type FlowStep = Flow["scenarios"][number]["steps"][number];

type State = "idle" | "active" | "failed";
type BoxNode = Node<{ label: string; state: State; selected: boolean; onSelect: (id: string) => void }, "box">;
type HopEdge = Edge<{ label?: string; state: State; order: number; stepKey: string }, "hop">;

const BOX_HEIGHT = 52;
const LABEL_ROOM = 72;

const BOX_STATE: Record<State, string> = {
  idle: "border-line-strong bg-surface text-muted hover:text-ink",
  active: "border-accent bg-accent-soft text-ink",
  failed: "border-danger border-dashed bg-danger-soft text-ink",
};

/** Edges run between box centers. The boxes are drawn above them. */
const CENTER = { left: "50%", top: "50%", opacity: 0, transform: "none" } as const;

function Box({ id, data }: NodeProps<BoxNode>) {
  return (
    <>
      <Handle type="target" position={Position.Top} style={CENTER} isConnectable={false} />
      <button
        type="button"
        aria-pressed={data.selected}
        onClick={() => data.onSelect(id)}
        className={`nodrag nopan flex size-full items-center justify-center rounded-lg border-2 px-1.5 py-1 text-center text-[0.8125rem] font-medium leading-tight transition-colors aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-brand-text ${BOX_STATE[data.state]}`}
      >
        {data.label}
      </button>
      <Handle type="source" position={Position.Bottom} style={CENTER} isConnectable={false} />
    </>
  );
}

function Hop({ id, source, target, data }: EdgeProps<HopEdge>) {
  const from = useInternalNode(source);
  const to = useInternalNode(target);
  if (!from || !to || !data) return null;
  const center = (node: typeof from) => ({
    x: node.internals.positionAbsolute.x + (node.measured.width ?? 0) / 2,
    y: node.internals.positionAbsolute.y + (node.measured.height ?? 0) / 2,
  });
  const [start, end] = [center(from), center(to)];
  const [path, labelX, labelY] = getStraightPath({ sourceX: start.x, sourceY: start.y, targetX: end.x, targetY: end.y });
  // Neighbours in a row may stand too close for a label between them, so it goes just below the line of boxes.
  const gap = Math.abs(end.x - start.x) - (from.measured.width ?? 0);
  const labelTop = start.y === end.y && gap < LABEL_ROOM ? labelY + BOX_HEIGHT / 2 + 12 : labelY;
  const color = data.state === "failed" ? "var(--danger)" : "var(--accent)";
  const lit = data.state !== "idle";

  return (
    <>
      <BaseEdge id={id} path={path} style={{ stroke: lit ? color : "var(--line-strong)", strokeWidth: lit ? 3 : 1.5 }} />
      {lit && (
        // The dot shows which way this step travels. The key restarts it on every step.
        <circle key={data.stepKey} r={6} fill={color} opacity={0} className="motion-reduce:hidden">
          <set attributeName="opacity" to="1" begin={`${data.order * 0.6}s`} />
          <animateMotion path={path} dur="0.9s" begin={`${data.order * 0.6}s`} repeatCount="3" fill="freeze" />
        </circle>
      )}
      {data.label && (
        <EdgeLabelRenderer>
          <span
            className="absolute bg-surface px-1 text-xs font-medium text-ink"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelTop}px)` }}
          >
            {data.label}
          </span>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = { box: Box };
const edgeTypes = { hop: Hop };

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

export function FlowCanvas(props: {
  flow: Flow;
  step: FlowStep;
  stepKey: string;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const { flow, step, stepKey, selected, onSelect } = props;
  const [ref, width] = useWidth();
  const columns = Math.max(...flow.nodes.map((node) => node.col)) + 1;
  const rows = Math.max(...flow.nodes.map((node) => node.row)) + 1;
  // Phones get the same grid turned on its side.
  const tall = width < 560;
  const [across, down] = tall ? [rows, columns] : [columns, rows];
  const rowHeight = tall ? 88 : 104;
  const cellWidth = width / across;
  const boxWidth = Math.min(180, cellWidth * (tall ? 0.9 : 0.76));
  const lit: State = step.tone === "error" ? "failed" : "active";

  const nodes: BoxNode[] = flow.nodes.map((node) => {
    const [x, y] = tall ? [node.row, node.col] : [node.col, node.row];
    return {
      id: node.id,
      type: "box",
      position: { x: (x + 0.5) * cellWidth - boxWidth / 2, y: (y + 0.5) * rowHeight - BOX_HEIGHT / 2 },
      width: boxWidth,
      height: BOX_HEIGHT,
      data: {
        label: node.label,
        state: step.nodes.includes(node.id) ? lit : "idle",
        selected: selected === node.id,
        onSelect,
      },
    };
  });

  // A hop may run against the direction an edge was declared in, or have no edge of its own.
  const hops = step.hops.map((hop, order) => ({ ...hop, order }));
  const isHop = (from: string, to: string) => hops.some((hop) => hop.from === from && hop.to === to);
  const labelOf = (from: string, to: string) => flow.edges.find((edge) => edge.from === from && edge.to === to)?.label;
  const edges: HopEdge[] = [
    ...flow.edges
      .filter((edge) => !isHop(edge.from, edge.to))
      .map((edge) => ({
        id: `${edge.from}-${edge.to}`,
        source: edge.from,
        target: edge.to,
        type: "hop" as const,
        data: { label: edge.label, state: "idle" as const, order: 0, stepKey },
      })),
    ...hops.map((hop) => ({
      id: `${hop.from}-${hop.to}`,
      source: hop.from,
      target: hop.to,
      type: "hop" as const,
      data: { label: labelOf(hop.from, hop.to), state: lit, order: hop.order, stepKey },
    })),
  ];

  return (
    // The extra room at the bottom is for the library's credit line.
    <div ref={ref} style={{ height: down * rowHeight + 12 }}>
      {width > 0 && (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          minZoom={1}
          maxZoom={1}
          // The figure already has a background, in both themes.
          style={{ background: "transparent" }}
          className="[&_.react-flow\_\_attribution]:bg-transparent! [&_.react-flow\_\_attribution_a]:inline-block [&_.react-flow\_\_attribution_a]:py-1.5 [&_.react-flow\_\_attribution_a]:text-muted!"
        />
      )}
    </div>
  );
}
