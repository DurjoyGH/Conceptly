import type { Relation } from "@/domain/visual";
import type { PanelOf } from "./types";
import { middleX, type Box } from "./use-boxes";

type ClassLink = PanelOf<"classes">["links"][number];
type ClassNode = PanelOf<"classes">["nodes"][number];
type Boxes = ReadonlyMap<string, Box>;

export interface Route {
  link: ClassLink;
  path: string;
  label: { x: number; y: number; anchor: "start" | "middle" | "end" };
}

/** Relations that mean the same thing at a box may share one line there. */
const FAMILY: Record<Relation, string> = {
  inherits: "parent",
  implements: "parent",
  association: "arrow",
  depends: "arrow",
  aggregation: "whole",
  composition: "whole",
};

/** A line may leave a box this far from its corner. */
const CORNER = 12;
const CHAR = 7.5;

/** Lines run straight between neighbours in a row, and with one bend between rows. */
export function routeLinks(nodes: readonly ClassNode[], links: readonly ClassLink[], boxes: Boxes, width: number): Route[] {
  const nodeOf = new Map(nodes.map((node) => [node.id, node]));
  const known = links.flatMap((link) => {
    const [from, to] = [nodeOf.get(link.from), nodeOf.get(link.to)];
    const [start, end] = [boxes.get(link.from), boxes.get(link.to)];
    return from && to && start && end ? [{ link, from, to, start, end }] : [];
  });
  type Known = (typeof known)[number];
  const isRow = ({ from, to }: Known) => from.row === to.row;
  const goesUp = ({ from, to }: Known) => from.row > to.row;

  // Every family of lines gets its own place on the top or bottom edge of a box, ordered by where it leads.
  const ports = new Map<string, { edge: string; key: string; toward: number[] }>();
  const portKey = (item: Known, end: "from" | "to") => {
    const side = goesUp(item) === (end === "from") ? "top" : "bottom";
    return { edge: `${item.link[end]}|${side}`, key: `${item.link[end]}|${side}|${FAMILY[item.link.relation]}|${end}` };
  };
  for (const item of known.filter((entry) => !isRow(entry))) {
    for (const end of ["from", "to"] as const) {
      const { edge, key } = portKey(item, end);
      const port = ports.get(key) ?? { edge, key, toward: [] };
      port.toward.push(middleX(end === "from" ? item.end : item.start));
      ports.set(key, port);
    }
  }
  const portOf = (item: Known, end: "from" | "to") => {
    const { edge, key } = portKey(item, end);
    const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const peers = [...ports.values()].filter((port) => port.edge === edge).sort((a, b) => mean(a.toward) - mean(b.toward));
    const box = end === "from" ? item.start : item.end;
    const index = peers.findIndex((port) => port.key === key);
    return {
      x: box.left + ((box.right - box.left) * (index + 1)) / (peers.length + 1),
      isLeftmost: peers.length > 1 && index === 0,
      /** Nothing else is attached to this edge, so the line may move along it. */
      isFree: peers.length === 1 && peers[0].toward.length === 1,
      reaches: (x: number) => x >= box.left + CORNER && x <= box.right - CORNER,
    };
  };
  /** Straight when one end can move to face the other. */
  const ends = (item: Known) => {
    const [from, to] = [portOf(item, "from"), portOf(item, "to")];
    if (to.isFree && to.reaches(from.x)) return { from, to, x1: from.x, x2: from.x };
    if (from.isFree && from.reaches(to.x)) return { from, to, x1: to.x, x2: to.x };
    return { from, to, x1: from.x, x2: to.x };
  };

  // The space under each row, where lines bend. Different upper boxes and families bend at different heights.
  const space = (row: number) => ({
    top: Math.max(...nodes.filter((node) => node.row === row).map((node) => boxes.get(node.id)?.bottom ?? 0)),
    bottom: Math.min(...nodes.filter((node) => node.row > row).map((node) => boxes.get(node.id)?.top ?? Infinity)),
  });
  const lane = (item: Known) => {
    const upper = goesUp(item) ? item.to : item.from;
    return { row: upper.row, key: `${upper.id}|${FAMILY[item.link.relation]}` };
  };
  const lanes = [...new Map(known.filter((item) => !isRow(item)).map((item) => [lane(item).key, lane(item)])).values()];

  return known.map((item) => {
    const { link, start, end } = item;
    if (isRow(item)) {
      const twins = known.filter((other) => [other.link.from, other.link.to].sort().join() === [link.from, link.to].sort().join());
      const shift = (twins.indexOf(item) - (twins.length - 1) / 2) * 22;
      const y = start.top + Math.min(start.bottom - start.top, end.bottom - end.top) / 2 + shift;
      const [x1, x2] = start.left < end.left ? [start.right, end.left] : [start.left, end.right];
      return { link, path: `M${x1} ${y}H${x2}`, label: { x: (x1 + x2) / 2, y: y - 8, anchor: "middle" } };
    }
    const up = goesUp(item);
    const { from, to, x1, x2 } = ends(item);
    const [y1, y2] = up ? [start.top, end.bottom] : [start.bottom, end.top];
    const { row, key } = lane(item);
    const own = lanes.filter((other) => other.row === row);
    const { top, bottom } = space(row);
    const bend = top + ((bottom - top) * (own.findIndex((other) => other.key === key) + 1)) / (own.length + 1);
    const [lowerX, lowerY] = up ? [x1, y1] : [x2, y2];
    const words = typeof link.label === "string" ? link.label.length * CHAR : 0;
    // Beside the line, on the outer side when two lines arrive next to each other.
    const isRight = lowerX + 8 + words < width && !((up ? from : to).isLeftmost && lowerX - 8 - words > 0);
    return {
      link,
      path: x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${bend}H${x2}V${y2}`,
      label: { x: lowerX + (isRight ? 8 : -8), y: lowerY - 8, anchor: isRight ? "start" : "end" },
    };
  });
}
