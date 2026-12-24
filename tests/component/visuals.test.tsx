// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { BinarySearchVisual } from "@/components/visuals/binary-search";
import { FlowDiagram } from "@/components/visuals/flow-diagram";
import { IdempotencyLabVisual } from "@/components/visuals/idempotency-lab";
import { SqlJoinsVisual } from "@/components/visuals/sql-joins";
import { TokenBucketVisual } from "@/components/visuals/token-bucket";
import { GrowthChart } from "@/components/visuals/growth-chart";
import { TracePlayer } from "@/components/visuals/trace/trace-player";
import { ANSWERS } from "@/content/answers";
import { array, frame, stack, text, trace } from "@/content/answers/builders";
import type { VisualBlock, VisualOf } from "@/domain/answer";
import { localize } from "@/domain/localized";
import { visualSchema } from "@/domain/visual";
import { getDictionary } from "@/i18n";

const props = { lang: "en", t: getDictionary("en").player } as const;
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

/** The step on screen, without the hidden copies that reserve its height. */
const currentStep = () => document.querySelector("[data-current-step]")?.textContent;

beforeAll(() => {
  // jsdom has no layout, so size observers have nothing to report.
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
});
afterEach(cleanup);

describe("BinarySearchVisual", () => {
  it("walks to the target and stops at the last step", () => {
    render(<BinarySearchVisual {...props} />);
    for (let i = 0; i < 12; i += 1) press("Next");
    expect(screen.getByText(/the answer is index 5/)).toBeTruthy();
  });
  it("explains a missing value", () => {
    render(<BinarySearchVisual {...props} />);
    fireEvent.click(screen.getByRole("radio", { name: "50" }));
    for (let i = 0; i < 12; i += 1) press("Next");
    expect(screen.getByText(/the answer is -1/)).toBeTruthy();
  });
});

describe("SqlJoinsVisual", () => {
  it.each([
    ["INNER JOIN", 3],
    ["LEFT JOIN", 4],
    ["RIGHT JOIN", 4],
    ["FULL OUTER JOIN", 5],
  ])("%s shows %i rows", (name, count) => {
    render(<SqlJoinsVisual {...props} />);
    fireEvent.click(screen.getByRole("radio", { name }));
    const result = screen.getByRole("table", { name: /Result/ });
    expect(within(result).getAllByRole("row")).toHaveLength(count + 1);
  });
});

describe("IdempotencyLabVisual", () => {
  it("charges again without a key and only once with one", () => {
    render(<IdempotencyLabVisual {...props} />);
    press("Pay 1200 BDT");
    press("Retry the payment");
    expect(screen.getByText("Total charged: 2400 BDT")).toBeTruthy();

    fireEvent.click(screen.getByRole("radio", { name: "With an idempotency key" }));
    press("Pay 1200 BDT");
    press("Retry the payment");
    press("Retry the payment");
    expect(screen.getByText("Total charged: 1200 BDT")).toBeTruthy();
  });
});

describe("TokenBucketVisual", () => {
  it("lets five of seven requests through", () => {
    render(<TokenBucketVisual {...props} />);
    press("Send 7 at once");
    expect(screen.getAllByText(/200$/)).toHaveLength(5);
    expect(screen.getAllByText(/#\d 429$/)).toHaveLength(2);
  });
});

const visuals = ANSWERS.flatMap((answer) =>
  localize(answer.sections, "en").flatMap((section) =>
    section.blocks
      .filter((block): block is VisualBlock => block.type === "visual")
      .map((visual) => ({ slug: answer.slug, visual })),
  ),
);
const ofKind = <K extends VisualBlock["component"]>(component: K) =>
  visuals
    .filter((entry): entry is { slug: string; visual: VisualOf<K> } => entry.visual.component === component)
    .map(({ slug, visual }) => [slug, visual] as const);

function playToTheEnd(steps: { title: string }[]) {
  for (const step of steps) {
    expect(currentStep()).toContain(step.title);
    press("Next");
  }
}

describe("TracePlayer", () => {
  it.each(ofKind("trace"))("%s plays every scenario", (_slug, visual) => {
    render(<TracePlayer trace={visual} {...props} />);
    for (const scenario of visual.scenarios) {
      if (visual.scenarios.length > 1) fireEvent.click(screen.getByRole("radio", { name: scenario.label }));
      playToTheEnd(scenario.frames);
    }
  });

  const sample = localize(
    visualSchema.parse(
      trace(text("Push", "Push"), { active: text("newest", "নতুন") }, [
        {
          id: "only",
          label: text("Only", "Only"),
          frames: [
            frame(text("Before", "আগে"), text("Nothing yet", "এখনো কিছু নেই"), [array([7, 9]), stack("Stack", [])]),
            frame(text("After", "পরে"), text("7 went in", "7 ঢুকল"), [array([7, 9]), stack("Stack", [7], { active: [0] })]),
          ],
        },
      ]),
    ),
    "en",
  ) as VisualOf<"trace">;

  it("says in words what a mark means", () => {
    render(<TracePlayer trace={sample} {...props} />);
    expect(within(screen.getByRole("list", { name: "Stack" })).getByText("empty")).toBeTruthy();
    press("Next");
    expect(screen.getByRole("list", { name: "Stack" }).textContent).toContain("7 (newest)");
  });
});

describe("FlowDiagram", () => {
  const flow = localize(
    visualSchema.parse({
      type: "visual",
      component: "flow",
      title: text("Two boxes", "দুটি বক্স"),
      nodes: [
        { id: "a", label: text("A", "A"), detail: text("First", "প্রথম"), col: 0, row: 0 },
        { id: "b", label: text("B", "B"), detail: text("Second", "দ্বিতীয়"), col: 1, row: 0 },
      ],
      edges: [{ from: "a", to: "b" }],
      scenarios: ["ok", "fails"].map((id) => ({
        id,
        label: text(id, id),
        steps: [
          { title: text(`${id} starts`, id), text: text("Go", "যান"), nodes: ["a"] },
          { title: text(`${id} ends`, id), text: text("Done", "শেষ"), nodes: ["b"], hops: [{ from: "a", to: "b" }] },
        ],
      })),
    }),
    "en",
  ) as VisualOf<"flow">;

  it.each([["two scenarios", flow] as const, ...ofKind("flow")])("%s plays every scenario", (_slug, visual) => {
    render(<FlowDiagram flow={visual} {...props} />);
    for (const scenario of visual.scenarios) {
      if (visual.scenarios.length > 1) fireEvent.click(screen.getByRole("radio", { name: scenario.label }));
      playToTheEnd(scenario.steps);
    }
  });
});

describe("GrowthChart", () => {
  const chart = { type: "visual", component: "growth-chart", title: "Growth", caption: "", curves: ["linear", "quadratic"] } as const;

  it("counts steps for the chosen size", () => {
    render(<GrowthChart lang="en" chart={{ ...chart, curves: [...chart.curves], view: "shape" }} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "20" } });
    expect(screen.getByRole("row", { name: "O(n²) 400" })).toBeTruthy();
  });
  it("estimates running time for large inputs", () => {
    render(<GrowthChart lang="en" chart={{ ...chart, curves: [...chart.curves], view: "budget" }} />);
    fireEvent.click(screen.getByRole("radio", { name: "1,000,000" }));
    expect(screen.getByRole("row", { name: "O(n²) 1,000,000,000,000 2.8 h" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "O(n) 1,000,000 10 ms" })).toBeTruthy();
  });
});
