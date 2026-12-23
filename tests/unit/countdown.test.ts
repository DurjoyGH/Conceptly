import { describe, expect, it } from "vitest";
import { formatClock, parseStartedAt, remainingSeconds, THINKING_PERIOD_MS } from "@/lib/countdown";

const START = 1_800_000_000_000;

describe("remainingSeconds", () => {
  it("starts at ten minutes", () => {
    expect(remainingSeconds(START, START)).toBe(600);
  });
  it("follows the clock rather than the number of ticks", () => {
    expect(remainingSeconds(START, START + 4 * 60_000)).toBe(360);
  });
  it("stays above zero until the period has fully elapsed", () => {
    expect(remainingSeconds(START, START + THINKING_PERIOD_MS - 1)).toBe(1);
    expect(remainingSeconds(START, START + THINKING_PERIOD_MS)).toBe(0);
  });
  it("never goes below zero or above the full period", () => {
    expect(remainingSeconds(START, START + 9 * THINKING_PERIOD_MS)).toBe(0);
    expect(remainingSeconds(START, START - 5_000)).toBe(600);
  });
});

describe("parseStartedAt", () => {
  it("accepts a past timestamp", () => {
    expect(parseStartedAt(String(START), START + 1)).toBe(START);
  });
  it.each([null, "", "abc", "-5", "1e3", "NaN", "0"])("rejects %s", (raw) => {
    expect(parseStartedAt(raw, START)).toBeNull();
  });
  it("rejects a start time in the future", () => {
    expect(parseStartedAt(String(START + 1), START)).toBeNull();
  });
});

it("formats a clock with two digits", () => {
  expect([600, 65, 9, 0].map(formatClock)).toEqual(["10:00", "01:05", "00:09", "00:00"]);
});
