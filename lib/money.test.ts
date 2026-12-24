import { describe, expect, it } from "vitest";
import { formatCents, isWholeCents, splitByWeights, splitEvenly, toCents } from "./money";

describe("isWholeCents", () => {
  it("accepts whole, non-negative amounts that can be stored exactly", () => {
    expect(isWholeCents(0)).toBe(true);
    expect(isWholeCents(1250)).toBe(true);
    expect(isWholeCents(Number.MAX_SAFE_INTEGER)).toBe(true);
  });

  it("rejects negative, fractional and too-large amounts", () => {
    expect(isWholeCents(-1)).toBe(false);
    expect(isWholeCents(10.5)).toBe(false);
    expect(isWholeCents(Number.MAX_SAFE_INTEGER + 1)).toBe(false);
    expect(isWholeCents(Number.NaN)).toBe(false);
  });
});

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

  it("rejects amounts too large to store exactly instead of rounding them", () => {
    // As cents this would be 9007199254740993, one more than JavaScript can hold exactly.
    expect(() => toCents("90071992547409.93")).toThrow("too large");
    expect(toCents("90071992547409.91")).toBe(Number.MAX_SAFE_INTEGER);
  });
});

describe("formatCents", () => {
  it("formats positive, zero and negative amounts", () => {
    expect(formatCents(1250)).toBe("$12.50");
    expect(formatCents(5)).toBe("$0.05");
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(-300)).toBe("-$3.00");
  });

  it("puts commas in thousands", () => {
    expect(formatCents(246500)).toBe("$2,465.00");
    expect(formatCents(-123456789)).toBe("-$1,234,567.89");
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

describe("splitByWeights", () => {
  it("splits in proportion to the weights", () => {
    expect(splitByWeights(3000, [2, 1])).toEqual([2000, 1000]);
    expect(splitByWeights(2000, [60, 40])).toEqual([1200, 800]);
  });

  it("gives leftover pennies to the largest remainders, not just the first people", () => {
    // $1.01 by [2, 1]: exact shares are 67.33 and 33.67 cents. The second person lost more
    // to rounding down (0.67 vs 0.33), so they get the leftover penny.
    expect(splitByWeights(101, [2, 1])).toEqual([67, 34]);
  });

  it("breaks ties in favor of whoever comes first", () => {
    expect(splitByWeights(1000, [1, 1, 1])).toEqual([334, 333, 333]);
  });

  it("gives nothing to a weight of zero", () => {
    expect(splitByWeights(1000, [0, 1, 2])).toEqual([0, 333, 667]);
  });

  it("always adds up to exactly the total", () => {
    const weightLists = [
      [1, 1, 1],
      [3, 7],
      [33, 33, 34],
      [1, 2, 3, 4, 5],
      [97, 2, 1],
    ];
    for (const total of [0, 1, 99, 1000, 12345, 99999]) {
      for (const weights of weightLists) {
        const shares = splitByWeights(total, weights);
        expect(shares.reduce((sum, s) => sum + s, 0)).toBe(total);
      }
    }
  });

  it("rejects bad weights", () => {
    expect(() => splitByWeights(1000, [])).toThrow();
    expect(() => splitByWeights(1000, [0, 0])).toThrow();
    expect(() => splitByWeights(1000, [1, -1])).toThrow();
    expect(() => splitByWeights(1000, [1.5, 1])).toThrow();
  });

  it("refuses to split when the math would stop being exact", () => {
    expect(() => splitByWeights(Number.MAX_SAFE_INTEGER, [1, 1])).toThrow("too large");
  });
});
