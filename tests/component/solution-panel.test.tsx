// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SolutionPanel } from "@/components/question/solution-panel";
import { getDictionary } from "@/i18n";

const START = new Date("2026-12-24T10:00:00Z").getTime();
const MINUTE = 60_000;
const CODE = "int main() {}";
const solution = { code: CODE, lines: [[{ text: CODE }]], notes: ["It starts at the last index."] };

const fetchMock = vi.fn();
let slugCounter = 0;
let slug = "";

function open(lang: "en" | "bn" = "en") {
  const { timer, code } = getDictionary(lang);
  return render(<SolutionPanel slug={slug} lang={lang} t={timer} code={code} />);
}
const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

beforeEach(() => {
  slugCounter += 1;
  slug = `problem-${slugCounter}`;
  localStorage.clear();
  vi.useFakeTimers({ now: START });
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockResolvedValue(Response.json({ data: solution }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("SolutionPanel", () => {
  it("counts down from ten minutes without requesting the code", async () => {
    open();
    expect(screen.getByRole("timer").textContent).toBe("10:00");
    await advance(9 * MINUTE + 59_000);
    expect(screen.getByRole("timer").textContent).toBe("00:01");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText(CODE)).toBeNull();
  });

  it("opens by itself after ten minutes", async () => {
    open();
    await advance(10 * MINUTE);
    expect(fetchMock.mock.calls[0][0]).toBe(`/api/v1/questions/${slug}/solution?lang=en`);
    expect(screen.getByText(CODE)).toBeTruthy();
    expect(screen.getByText(getDictionary("en").timer.announceReady)).toBeTruthy();
    expect(screen.queryByRole("timer")).toBeNull();
  });

  it("keeps the original start time after leaving the page", async () => {
    open();
    await advance(4 * MINUTE);
    cleanup();
    await advance(3 * MINUTE);
    open();
    expect(screen.getByRole("timer").textContent).toBe("03:00");
  });

  it("stays open on a later visit", async () => {
    localStorage.setItem(`conceptly:started:${slug}`, String(START - 60 * MINUTE));
    open();
    await advance(0);
    expect(screen.getByText(CODE)).toBeTruthy();
  });

  it("restarts when the stored time is invalid or in the future", () => {
    localStorage.setItem(`conceptly:started:${slug}`, String(START + 60 * MINUTE));
    open();
    expect(screen.getByRole("timer").textContent).toBe("10:00");
  });

  it("offers a retry when loading fails", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    open();
    await advance(10 * MINUTE);
    const retry = screen.getByRole("button", { name: "Try again" });
    await act(async () => retry.click());
    expect(screen.getByText(CODE)).toBeTruthy();
  });

  it("shows Bengali digits in Bengali", () => {
    open("bn");
    expect(screen.getByRole("timer").textContent).toBe("১০:০০");
  });
});
