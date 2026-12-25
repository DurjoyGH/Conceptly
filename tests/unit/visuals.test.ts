import { describe, expect, it } from "vitest";
import { routeLinks } from "@/components/visuals/trace/class-links";
import type { PanelOf } from "@/components/visuals/trace/types";
import type { Box } from "@/components/visuals/trace/use-boxes";
import { classes, frame, objects, text, trace, type ClassSpecs } from "@/content/answers/builders";
import { visualSchema, type PanelInput } from "@/domain/visual";

const words = text("words", "শব্দ");
const show = (panel: PanelInput) =>
  visualSchema.safeParse(
    trace(words, { active: words }, [{ id: "one", label: words, frames: [frame(words, words, [panel]), frame(words, words, [panel])] }]),
  );
const problems = (panel: PanelInput) => show(panel).error?.issues.map((issue) => issue.message) ?? [];

const SHAPES: ClassSpecs = {
  shape: { name: "Shape", type: "interface", at: [0.5, 0], methods: ["area()"] },
  circle: { name: "Circle", at: [0, 1], methods: ["area()"] },
  square: { name: "Square", at: [1, 1] },
};
const LINKS = ["circle implements shape", "square implements shape"];

describe("class diagrams", () => {
  it("accepts classes and marks a class, a member and a link by name", () => {
    const panel = classes(SHAPES, LINKS, { active: ["circle", "circle.area()", "circle>shape"] });
    expect(show(panel).success).toBe(true);
    expect(panel.nodes.map((node) => node.mark)).toEqual([undefined, "active", undefined]);
    expect(panel.nodes[1].methods?.[0]).toEqual({ text: "area()", mark: "active" });
    expect(panel.links?.map((link) => link.mark)).toEqual(["active", undefined]);
  });
  it("reads a label after the colon", () => {
    const panel = classes(SHAPES, ["circle association square: 0..*"]);
    expect(panel.links?.[0]).toEqual({ from: "circle", to: "square", relation: "association", label: "0..*" });
    expect(show(panel).success).toBe(true);
  });
  it.each([
    ["an unknown relation", classes(SHAPES, ["circle likes shape"]), /Invalid option/],
    ["an unknown class", classes(SHAPES, ["circle inherits oval"]), /Unknown node: oval/],
    ["classes on top of each other", classes({ ...SHAPES, dot: { name: "Dot", at: [0.5, 1] } }, []), /overlaps/],
    ["a long label between neighbours", classes(SHAPES, ["circle depends square: creates"]), /too long/],
    [
      "a line through another class",
      classes({ ...SHAPES, disc: { name: "Disc", at: [0, 2] }, top: { name: "Top", at: [1.5, 0] } }, ["disc inherits shape"]),
      /stands in the way/,
    ],
  ])("rejects %s", (_, panel, message) => {
    expect(problems(panel).join()).toMatch(message);
  });
});

describe("objects in memory", () => {
  const spec = {
    variables: [{ name: "a", to: "list1" }],
    objects: [{ id: "list1", type: "List", fields: [{ name: "size", value: "1" }] }],
  };
  it("accepts references, values and null", () => {
    expect(show(objects(spec, { active: ["a", "list1.size"] })).success).toBe(true);
    expect(show(objects({ ...spec, variables: [{ name: "a", to: null }] })).success).toBe(true);
  });
  it("rejects a reference to nothing, and a name that holds two things", () => {
    expect(problems(objects({ ...spec, variables: [{ name: "a", to: "list2" }] })).join()).toMatch(/Unknown node: list2/);
    expect(problems(objects({ ...spec, variables: [{ name: "a", to: "list1", value: "1" }] })).join()).toMatch(/either/);
  });
});

describe("routeLinks", () => {
  const box = (left: number, top: number): Box => ({ left, right: left + 100, top, bottom: top + 40 });
  const boxes = new Map([
    ["shape", box(100, 0)],
    ["circle", box(0, 100)],
    ["square", box(200, 100)],
  ]);
  const route = (links: string[]) => {
    const parsed = visualSchema.parse(
      trace(words, {}, [{ id: "one", label: words, frames: [1, 2].map(() => frame(words, words, [classes(SHAPES, links)])) }]),
    );
    if (parsed.component !== "trace") throw new Error("not a trace");
    const { nodes, links: found } = parsed.scenarios[0].frames[0].panels[0] as unknown as PanelOf<"classes">;
    return routeLinks(nodes, found, boxes, 300).map(({ path }) => path);
  };
  it("lets subclasses share the last part of the line to their parent", () => {
    expect(route(LINKS)).toEqual(["M50 100V70H150V40", "M250 100V70H150V40"]);
  });
  it("gives different relations their own place on a box", () => {
    const [implementing, using] = route(["circle implements shape", "shape depends square"]);
    expect(implementing.split("H")[1]).not.toBe(using.split("H")[0].slice(1).split(" ")[0]);
    expect(using.endsWith("V100")).toBe(true);
  });
  it("draws neighbours in a row with a straight line", () => {
    expect(route(["circle association square"])).toEqual(["M100 120H200"]);
  });
});
