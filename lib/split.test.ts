import { describe, expect, it } from "vitest";
import { computeShares } from "./split";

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
      "Shares add up to $19.00 but the expense is $20.00",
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

describe("computeShares: people", () => {
  it("rejects an empty list or the same person twice, for every split type", () => {
    expect(() => computeShares(100, { type: "even", among: [] })).toThrow();
    expect(() => computeShares(100, { type: "even", among: ["Ana", "Ana"] })).toThrow();
    expect(() => computeShares(0, { type: "exact", shares: [] })).toThrow();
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
