import { describe, expect, it } from "vitest";
import { toBase62, traceBase62 } from "@/lib/algorithms/base62";
import { traceBinarySearch } from "@/lib/algorithms/binary-search";
import { traceBrackets } from "@/lib/algorithms/brackets";
import { planRetries } from "@/lib/algorithms/retry";
import { buildSearchTree, searchPath } from "@/lib/algorithms/search-tree";
import { joinRows, type JoinType } from "@/lib/algorithms/sql-join";
import { refill, takeToken } from "@/lib/algorithms/token-bucket";

describe("traceBinarySearch", () => {
  const values = [3, 8, 12, 17, 23, 31, 42, 56, 64, 71];

  it("finds every value at its own index", () => {
    values.forEach((value, index) => {
      expect(traceBinarySearch(values, value).at(-1)).toMatchObject({ mid: index, outcome: "found" });
    });
  });
  it.each([1, 24, 99])("reports %i as missing", (target) => {
    expect(traceBinarySearch(values, target).at(-1)).toMatchObject({ mid: null, outcome: "missing" });
  });
  it("handles an empty array", () => {
    expect(traceBinarySearch([], 5)).toEqual([{ low: 0, high: -1, mid: null, outcome: "missing" }]);
  });
  it("needs at most ten comparisons for 1,000 values", () => {
    const large = Array.from({ length: 1000 }, (_, index) => index);
    const worst = Math.max(...large.map((value) => traceBinarySearch(large, value).length));
    expect(worst).toBeLessThanOrEqual(10);
  });
});

describe("traceBrackets", () => {
  it.each([
    ["", "all-closed"],
    ["{[()]}", "all-closed"],
    ["()[]{}", "all-closed"],
    ["(]", "mismatch"],
    ["([)]", "mismatch"],
    ["())", "nothing-open"],
    ["((", "left-open"],
  ])("%s ends with %s", (input, action) => {
    expect(traceBrackets(input).at(-1)?.action).toBe(action);
  });
  it("keeps the stack as it was after each step", () => {
    expect(traceBrackets("([])").map((step) => step.stack.join(""))).toEqual(["(", "([", "(", "", ""]);
  });
});

describe("base62", () => {
  it.each([
    [0, "0"],
    [61, "Z"],
    [62, "10"],
    [125, "21"],
  ])("encodes %i as %s", (id, code) => {
    expect(toBase62(id)).toBe(code);
  });
  it("shows division steps from the last digit to the first", () => {
    expect(traceBase62(125).map((step) => step.remainder)).toEqual([1, 2]);
  });
  it("gives different ids different codes", () => {
    const codes = Array.from({ length: 5000 }, (_, id) => toBase62(id));
    expect(new Set(codes).size).toBe(5000);
  });
  it("rejects invalid ids", () => {
    expect(() => toBase62(-1)).toThrow(RangeError);
  });
});

describe("token bucket", () => {
  const config = { capacity: 3, refillPerSecond: 1 };

  it("allows a burst up to capacity, then rejects", () => {
    let bucket = { tokens: 3, updatedAt: 0 };
    const results = [0, 0, 0, 0].map((now) => {
      const result = takeToken(bucket, now, config);
      bucket = result.bucket;
      return result.allowed;
    });
    expect(results).toEqual([true, true, true, false]);
  });
  it("needs a whole token", () => {
    const empty = { tokens: 0, updatedAt: 0 };
    expect(takeToken(empty, 900, config).allowed).toBe(false);
    expect(takeToken(empty, 1000, config).allowed).toBe(true);
  });
  it("never refills past capacity or runs backwards", () => {
    expect(refill({ tokens: 2, updatedAt: 0 }, 60_000, config).tokens).toBe(3);
    expect(refill({ tokens: 2, updatedAt: 500 }, 0, config)).toEqual({ tokens: 2, updatedAt: 500 });
  });
});

describe("joinRows", () => {
  const customers = [
    { id: 1, name: "Rafi" },
    { id: 2, name: "Nadia" },
    { id: 3, name: "Tanvir" },
  ];
  const orders = [
    { id: 101, customerId: 1, item: "Keyboard" },
    { id: 102, customerId: 1, item: "Mouse" },
    { id: 103, customerId: 2, item: "Monitor" },
    { id: 104, customerId: null, item: "Webcam" },
  ];
  const ids = (type: JoinType) =>
    joinRows(customers, orders, type).map((row) => [row.customer?.id ?? null, row.order?.id ?? null]);
  const matched = [[1, 101], [1, 102], [2, 103]];

  it("inner keeps matches only", () => expect(ids("inner")).toEqual(matched));
  it("left keeps every customer", () => expect(ids("left")).toEqual([...matched, [3, null]]));
  it("right keeps every order", () => expect(ids("right")).toEqual([...matched, [null, 104]]));
  it("full keeps both", () => expect(ids("full")).toEqual([...matched, [3, null], [null, 104]]));
});

describe("planRetries", () => {
  it("doubles the wait after each failure", () => {
    const plan = planRetries({ succeedsOn: 4, maxAttempts: 5, baseSeconds: 1 });
    expect(plan.attempts.map((attempt) => attempt.at)).toEqual([0, 1, 3, 7]);
    expect(plan.deadLettered).toBe(false);
  });
  it("gives up after the last attempt", () => {
    const plan = planRetries({ succeedsOn: null, maxAttempts: 5, baseSeconds: 1 });
    expect(plan.attempts).toHaveLength(5);
    expect(plan.deadLettered).toBe(true);
  });
});

describe("buildSearchTree", () => {
  const values = [4, 9, 12, 17, 21, 26, 31, 35, 42, 48, 53, 60, 67, 74, 88];
  const tree = buildSearchTree(values);

  it("keeps every link in search order and stays balanced", () => {
    expect(tree.map(({ value }) => value)).toEqual(values);
    expect(Math.max(...tree.map(({ depth }) => depth))).toBe(3);
    expect(tree.filter(({ parent }) => parent === null)).toHaveLength(1);
  });
  it.each(values)("reaches %i within four checks", (target) => {
    const path = searchPath(tree, target);
    expect(path[0]).toBe(35);
    expect(path.at(-1)).toBe(target);
    expect(path.length).toBeLessThanOrEqual(4);
  });
  it("follows the path the hero describes", () => {
    expect(searchPath(tree, 53)).toEqual([35, 60, 48, 53]);
  });
  it("stops at a leaf when the value is missing", () => {
    expect(searchPath(tree, 50)).toEqual([35, 60, 48, 53]);
    expect(searchPath([], 1)).toEqual([]);
  });
});
