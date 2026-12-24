export interface SearchNode {
  value: number;
  /** Position in sorted order, which is also the left-to-right order of the drawing. */
  order: number;
  depth: number;
  parent: number | null;
}

/** Builds a balanced search tree from sorted values. The middle value of each part becomes its root. */
export function buildSearchTree(sorted: readonly number[]): SearchNode[] {
  const nodes: SearchNode[] = [];
  const grow = (from: number, to: number, depth: number, parent: number | null) => {
    if (from > to) return;
    const order = Math.floor((from + to) / 2);
    nodes.push({ value: sorted[order], order, depth, parent });
    grow(from, order - 1, depth + 1, sorted[order]);
    grow(order + 1, to, depth + 1, sorted[order]);
  };
  grow(0, sorted.length - 1, 0, null);
  return nodes.sort((a, b) => a.order - b.order);
}

/** The values compared with the target on the way down, from the root to the target. */
export function searchPath(nodes: readonly SearchNode[], target: number): number[] {
  const path: number[] = [];
  let current = nodes.find((node) => node.parent === null);
  while (current) {
    const { value } = current;
    path.push(value);
    if (value === target) return path;
    current = nodes.find((node) => node.parent === value && (target < value ? node.value < value : node.value > value));
  }
  return path;
}
