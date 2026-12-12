import { describe, expect, it } from "vitest";
import { formatCents, splitEvenly, toCents } from "./money";

describe("toCents", () => {
  it("handles whole dollars, one decimal and two decimals", () => {
    expect(toCents("12")).toBe(1200);
    expect(toCents("12.5")).toBe(1250);
    expect(toCents("12.05")).toBe(1205);
    expect(toCents(" 0.99 ")).toBe(99);
  });

  it("avoids floating-point errors", () => {
    // As a float, 19.99 * 100 is 1998.9999999999998
    expect(toCents("19.99")).toBe(1999);
  });

  it("rejects input that is not an amount", () => {
    expect(() => toCents("abc")).toThrow();
    expect(() => toCents("-5")).toThrow();
    expect(() => toCents("1.234")).toThrow();
    expect(() => toCents("")).toThrow();
  });
});

describe("formatCents", () => {
  it("formats positive, zero and negative amounts", () => {
    expect(formatCents(1250)).toBe("$12.50");
    expect(formatCents(5)).toBe("$0.05");
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(-300)).toBe("-$3.00");
  });
});

describe("splitEvenly", () => {
  it("splits evenly when it divides exactly", () => {
    expect(splitEvenly(900, 3)).toEqual([300, 300, 300]);
  });

  it("gives leftover pennies to the first people and keeps the total exact", () => {
    const shares = splitEvenly(1000, 3);
    expect(shares).toEqual([334, 333, 333]);
    expect(shares.reduce((sum, s) => sum + s, 0)).toBe(1000);
  });

  it("rejects bad input", () => {
    expect(() => splitEvenly(1000, 0)).toThrow();
    expect(() => splitEvenly(10.5, 2)).toThrow();
  });
});
