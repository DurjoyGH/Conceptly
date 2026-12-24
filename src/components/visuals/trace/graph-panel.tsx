"use client";

import cytoscape, { type Core, type StylesheetJson } from "cytoscape";
import { useEffect, useRef } from "react";
import { MARKS, type Mark } from "@/domain/visual";
import { MARK_LINE, MARK_SHAPE, useDescribe } from "./marks";
import { PanelLabel } from "./panel-label";
import type { PanelOf, PanelProps } from "./types";

type Graph = PanelOf<"graph">;

/** Cytoscape paints on a canvas, which cannot read CSS variables, so they are looked up here. */
function stylesheet(container: HTMLElement, directed: boolean, duration: number): StylesheetJson {
  const computed = getComputedStyle(container);
  const color = (value: string) => {
    const name = /var\((--[\w-]+)\)/.exec(value)?.[1];
    return (name && computed.getPropertyValue(name).trim()) || value;
  };
  const dashes = (dash?: string) => dash?.split(" ").map(Number) ?? [6, 3];
  const node = (mark: Mark | "plain") => {
    const style = MARK_SHAPE[mark];
    return {
      "background-color": color(style.fill),
      "border-color": color(style.stroke),
      "border-width": style.width,
      "border-style": style.dash ? ("dashed" as const) : ("solid" as const),
      color: color(style.text),
    };
  };
  const edge = (mark: Mark | "plain") => {
    const style = MARK_LINE[mark];
    return {
      "line-color": color(style.stroke),
      "target-arrow-color": color(style.stroke),
      width: Math.min(style.width, 3.5),
      "line-style": style.dash ? ("dashed" as const) : ("solid" as const),
      "line-dash-pattern": dashes(style.dash),
    };
  };
  return [
    {
      selector: "node",
      style: {
        label: "data(label)",
        width: 46,
        height: 46,
        "font-family": computed.fontFamily,
        "font-size": 14,
        "font-weight": 600,
        "text-wrap": "wrap",
        "text-valign": "center",
        "text-halign": "center",
        "line-height": 1.15,
        "transition-property": "background-color, border-color",
        "transition-duration": duration,
        ...node("plain"),
      },
    },
    { selector: "node[?wide]", style: { width: 62, height: 50, shape: "round-rectangle", "font-size": 12 } },
    {
      selector: "edge",
      style: {
        label: "data(label)",
        "curve-style": "bezier",
        "target-arrow-shape": directed ? "triangle" : "none",
        "font-size": 12,
        color: color("var(--ink)"),
        "text-background-color": color("var(--surface)"),
        "text-background-opacity": 1,
        "text-background-padding": "2px",
        ...edge("plain"),
      },
    },
    ...MARKS.flatMap((mark) => [
      { selector: `node.${mark}`, style: node(mark) },
      { selector: `edge.${mark}`, style: edge(mark) },
    ]),
  ];
}

const edgeId = (edge: Graph["edges"][number]) => `${edge.from}--${edge.to}`;

function elements(graph: Graph, width: number, height: number) {
  const pad = 34;
  return [
    ...graph.nodes.map((node) => ({
      group: "nodes" as const,
      data: { id: node.id },
      position: {
        x: pad + (node.x / 100) * (width - 2 * pad),
        y: pad + (node.y / 100) * (height - 2 * pad),
      },
    })),
    ...graph.edges.map((edge) => ({
      group: "edges" as const,
      data: { id: edgeId(edge), source: edge.from, target: edge.to },
    })),
  ];
}

/** Changes marks and labels in place, so colors fade from one step to the next. */
function paint(cy: Core, graph: Graph) {
  cy.batch(() => {
    for (const node of graph.nodes) {
      cy.getElementById(node.id)
        .data({ label: node.note ? `${node.value}\n${node.note}` : node.value, wide: node.value.length > 3 || Boolean(node.note) })
        .classes(node.mark ?? "");
    }
    for (const edge of graph.edges) {
      cy.getElementById(edgeId(edge)).data("label", edge.label ?? "").classes(edge.mark ?? "");
    }
  });
}

export function GraphPanel({ panel }: PanelProps<"graph">) {
  const container = useRef<HTMLDivElement>(null);
  const core = useRef<Core | null>(null);
  const latest = useRef(panel);
  const describe = useDescribe();
  // The drawing is rebuilt only when nodes or edges are added, removed or moved.
  const shape = JSON.stringify([
    panel.directed,
    panel.nodes.map(({ id, x, y }) => [id, x, y]),
    panel.edges.map(edgeId),
  ]);

  useEffect(() => {
    latest.current = panel;
    if (core.current) paint(core.current, panel);
  }, [panel]);

  useEffect(() => {
    const host = container.current;
    if (!host) return;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250;
    const draw = () => {
      const graph = latest.current;
      core.current?.destroy();
      const cy = cytoscape({
        container: host,
        elements: elements(graph, host.clientWidth, host.clientHeight),
        style: stylesheet(host, graph.directed, duration),
        layout: { name: "preset", fit: false },
        userZoomingEnabled: false,
        userPanningEnabled: false,
        boxSelectionEnabled: false,
        autoungrabify: true,
        autounselectify: true,
      });
      paint(cy, graph);
      core.current = cy;
    };
    let width = 0;
    const resize = new ResizeObserver(() => {
      if (host.clientWidth === width) return;
      width = host.clientWidth;
      draw();
    });
    const theme = new MutationObserver(draw);
    resize.observe(host);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => {
      resize.disconnect();
      theme.disconnect();
      core.current?.destroy();
      core.current = null;
    };
  }, [shape]);

  const valueOf = (id: string) => panel.nodes.find((node) => node.id === id)?.value ?? id;
  const arrow = panel.directed ? "→" : "–";
  const summary = [
    ...panel.nodes.map((node) => describe(node.value, node.mark, node.note)),
    ...panel.edges.map((edge) => describe(`${valueOf(edge.from)} ${arrow} ${valueOf(edge.to)}`, edge.mark, edge.label)),
  ].join("; ");
  const tall = new Set(panel.nodes.map((node) => node.y)).size > 3;

  return (
    <div>
      <PanelLabel>{panel.label}</PanelLabel>
      {/* Touches go to the page, so the drawing never traps scrolling. */}
      <div role="img" aria-label={summary} className={`pointer-events-none w-full ${tall ? "h-80" : "h-60"}`}>
        <div ref={container} className="size-full" />
      </div>
    </div>
  );
}
