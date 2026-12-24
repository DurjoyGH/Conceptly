import type { GrowthCurve } from "@/domain/visual";

/** A common rule of thumb for simple operations in C++. Real programs vary a lot around it. */
export const OPERATIONS_PER_SECOND = 1e8;

const FORMULAS: Record<GrowthCurve, (n: number) => number> = {
  logarithmic: (n) => Math.log2(n),
  linear: (n) => n,
  linearithmic: (n) => n * Math.log2(n),
  quadratic: (n) => n * n,
};

/** Steps for an input of size n, with every constant factor set to 1. */
export function growth(curve: GrowthCurve, n: number): number {
  return FORMULAS[curve](n);
}
