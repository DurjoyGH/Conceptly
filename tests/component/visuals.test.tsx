// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BinarySearchVisual } from "@/components/visuals/binary-search";
import { FlowDiagram } from "@/components/visuals/flow-diagram";
import { IdempotencyLabVisual } from "@/components/visuals/idempotency-lab";
import { SqlJoinsVisual } from "@/components/visuals/sql-joins";
import { TokenBucketVisual } from "@/components/visuals/token-bucket";
import { QUESTIONS } from "@/content/questions";
import { localize } from "@/domain/localized";
import type { BlockOf } from "@/domain/question";
import { getDictionary } from "@/i18n";

const props = { lang: "en", t: getDictionary("en").player } as const;
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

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

describe("FlowDiagram", () => {
  const flows = QUESTIONS.flatMap((question) =>
    localize(question.sections, "en").flatMap((section) =>
      section.blocks.filter((block): block is BlockOf<"flow"> => block.type === "flow"),
    ),
  );

  it.each(flows.map((flow) => [flow.title, flow] as const))("%s plays every scenario", (_title, flow) => {
    render(<FlowDiagram flow={flow} {...props} />);
    for (const scenario of flow.scenarios) {
      fireEvent.click(screen.getByRole("radio", { name: scenario.label }));
      scenario.steps.forEach((step) => {
        expect(screen.getByText(step.title)).toBeTruthy();
        press("Next");
      });
    }
  });
});
