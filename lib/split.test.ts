import { describe, expect, it } from "vitest";
import { computeShares, describeSplit } from "./split";

describe("computeShares: even", () => {
  it("splits evenly and keeps the leftover pennies", () => {
    expect(computeShares(1000, { type: "even", among: ["Ana", "Ben", "Cal"] })).toEqual([
      { person: "Ana", amountCents: 334 },
      { person: "Ben", amountCents: 333 },
      { person: "Cal", amountCents: 333 },
    ]);
  });
});

describe("computeShares: exact", () => {
  it("uses the amounts it was given", () => {
    const shares = [
      { person: "Ana", amountCents: 1500 },
      { person: "Ben", amountCents: 500 },
    ];
    expect(computeShares(2000, { type: "exact", shares })).toEqual(shares);
  });

  it("allows a share of zero", () => {
    const shares = [
      { person: "Ana", amountCents: 2000 },
      { person: "Ben", amountCents: 0 },
    ];
    expect(computeShares(2000, { type: "exact", shares })).toEqual(shares);
  });

  it("rejects shares that don't add up to the total", () => {
    const tooLittle = [
      { person: "Ana", amountCents: 1000 },
      { person: "Ben", amountCents: 900 },
    ];
    expect(() => computeShares(2000, { type: "exact", shares: tooLittle })).toThrow(
      "Amounts add up to $19.00 but the expense is $20.00",
    );

    const tooMuch = [
      { person: "Ana", amountCents: 1000 },
      { person: "Ben", amountCents: 1001 },
    ];
    expect(() => computeShares(2000, { type: "exact", shares: tooMuch })).toThrow();
  });

  it("rejects negative or fractional shares, even if the total matches", () => {
    const negative = [
      { person: "Ana", amountCents: 2500 },
      { person: "Ben", amountCents: -500 },
    ];
    expect(() => computeShares(2000, { type: "exact", shares: negative })).toThrow();

    const fractional = [
      { person: "Ana", amountCents: 1000.5 },
      { person: "Ben", amountCents: 999.5 },
    ];
    expect(() => computeShares(2000, { type: "exact", shares: fractional })).toThrow();
  });

  it("returns copies, so changing the result can't change the expense", () => {
    const shares = [{ person: "Ana", amountCents: 100 }];
    const result = computeShares(100, { type: "exact", shares });
    result[0].amountCents = 0;
    expect(shares[0].amountCents).toBe(100);
  });
});

describe("computeShares: percent", () => {
  it("splits by percentage", () => {
    const percents = [
      { person: "Ana", weight: 60 },
      { person: "Ben", weight: 40 },
    ];
    expect(computeShares(2000, { type: "percent", percents })).toEqual([
      { person: "Ana", amountCents: 1200 },
      { person: "Ben", amountCents: 800 },
    ]);
  });

  it("keeps the total exact when percentages don't divide evenly", () => {
    // 33/33/34% of 10 cents is 3.3, 3.3 and 3.4 cents. Rounded down that's 3 + 3 + 3 = 9,
    // so one penny is left, and it goes to Cal, whose share lost the most (0.4) to rounding.
    const percents = [
      { person: "Ana", weight: 33 },
      { person: "Ben", weight: 33 },
      { person: "Cal", weight: 34 },
    ];
    expect(computeShares(10, { type: "percent", percents })).toEqual([
      { person: "Ana", amountCents: 3 },
      { person: "Ben", amountCents: 3 },
      { person: "Cal", amountCents: 4 },
    ]);
  });

  it("rejects percentages that don't add up to 100", () => {
    const percents = [
      { person: "Ana", weight: 50 },
      { person: "Ben", weight: 40 },
    ];
    expect(() => computeShares(2000, { type: "percent", percents })).toThrow(
      "Percentages add up to 90% but must add up to 100%",
    );
  });
});

describe("computeShares: shares", () => {
  it("splits by number of shares", () => {
    // Ana and Ben shared a room for 2 nights, Cal stayed 1 night.
    const weights = [
      { person: "Ana", weight: 2 },
      { person: "Ben", weight: 2 },
      { person: "Cal", weight: 1 },
    ];
    expect(computeShares(25000, { type: "shares", weights })).toEqual([
      { person: "Ana", amountCents: 10000 },
      { person: "Ben", amountCents: 10000 },
      { person: "Cal", amountCents: 5000 },
    ]);
  });

  it("rejects shares that are all zero, negative or fractional", () => {
    const split = (weight: number) =>
      computeShares(1000, { type: "shares", weights: [{ person: "Ana", weight }] });
    expect(() => split(0)).toThrow();
    expect(() => split(-1)).toThrow();
    expect(() => split(1.5)).toThrow();
  });
});

describe("computeShares: people", () => {
  it("rejects an empty list or the same person twice, for every split type", () => {
    expect(() => computeShares(100, { type: "even", among: [] })).toThrow();
    expect(() => computeShares(100, { type: "even", among: ["Ana", "Ana"] })).toThrow();
    expect(() => computeShares(0, { type: "exact", shares: [] })).toThrow();
    expect(() => computeShares(100, { type: "shares", weights: [] })).toThrow();
    const twice = [
      { person: "Ana", weight: 50 },
      { person: "Ana", weight: 50 },
    ];
    expect(() => computeShares(100, { type: "percent", percents: twice })).toThrow();
    expect(() =>
      computeShares(100, {
        type: "exact",
        shares: [
          { person: "Ana", amountCents: 50 },
          { person: "Ana", amountCents: 50 },
        ],
      }),
    ).toThrow();
  });
});

describe("describeSplit", () => {
  const nameOf = (id: string) => ({ a: "Ana", b: "Ben" })[id] ?? id;

  it("describes every kind of split using people's names", () => {
    expect(describeSplit({ type: "even", among: ["a", "b"] }, nameOf)).toBe("Evenly: Ana, Ben");
    expect(
      describeSplit(
        {
          type: "exact",
          shares: [
            { person: "a", amountCents: 1200 },
            { person: "b", amountCents: 800 },
          ],
        },
        nameOf,
      ),
    ).toBe("By amount: Ana $12.00, Ben $8.00");
    expect(
      describeSplit(
        {
          type: "percent",
          percents: [
            { person: "a", weight: 60 },
            { person: "b", weight: 40 },
          ],
        },
        nameOf,
      ),
    ).toBe("By percent: Ana 60%, Ben 40%");
    expect(
      describeSplit(
        {
          type: "shares",
          weights: [
            { person: "a", weight: 2 },
            { person: "b", weight: 1 },
          ],
        },
        nameOf,
      ),
    ).toBe("By shares: Ana 2, Ben 1");
  });
});
