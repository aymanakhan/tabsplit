import { describe, expect, it } from "vitest";
import { computeBalances, settleUp, type Expense } from "./settle";
import type { Split } from "./split";

const even = (among: string[]): Split => ({ type: "even", among });
const sum = (values: Iterable<number>) => [...values].reduce((a, b) => a + b, 0);

describe("computeBalances", () => {
  it("credits the payer and charges everyone who shared", () => {
    const expenses: Expense[] = [
      {
        description: "Dinner",
        amountCents: 3000,
        paidBy: "Ana",
        split: even(["Ana", "Ben", "Cal"]),
      },
    ];
    const balances = computeBalances(["Ana", "Ben", "Cal"], expenses);

    expect(balances.get("Ana")).toBe(2000); // paid 30, owes 10 of it
    expect(balances.get("Ben")).toBe(-1000);
    expect(balances.get("Cal")).toBe(-1000);
  });

  it("always adds up to zero, even with leftover pennies", () => {
    const expenses: Expense[] = [
      { description: "Taxi", amountCents: 1000, paidBy: "Ben", split: even(["Ana", "Ben", "Cal"]) },
      { description: "Snacks", amountCents: 777, paidBy: "Cal", split: even(["Ana", "Cal"]) },
    ];
    const balances = computeBalances(["Ana", "Ben", "Cal"], expenses);

    expect(sum(balances.values())).toBe(0);
  });

  it("adds up to zero with every kind of split, even with awkward amounts", () => {
    const members = ["Ana", "Ben", "Cal"];
    const expenses: Expense[] = [
      { description: "Taxi", amountCents: 1001, paidBy: "Ana", split: even(members) },
      {
        description: "Lunch",
        amountCents: 2399,
        paidBy: "Ben",
        split: {
          type: "exact",
          shares: [
            { person: "Ana", amountCents: 1200 },
            { person: "Cal", amountCents: 1199 },
          ],
        },
      },
      {
        description: "Rent",
        amountCents: 133337,
        paidBy: "Cal",
        split: {
          type: "percent",
          percents: [
            { person: "Ana", weight: 33 },
            { person: "Ben", weight: 33 },
            { person: "Cal", weight: 34 },
          ],
        },
      },
      {
        description: "Cabin",
        amountCents: 25001,
        paidBy: "Ana",
        split: {
          type: "shares",
          weights: [
            { person: "Ana", weight: 2 },
            { person: "Ben", weight: 2 },
            { person: "Cal", weight: 1 },
          ],
        },
      },
    ];
    const balances = computeBalances(members, expenses);

    expect(sum(balances.values())).toBe(0);
  });

  it("rejects expenses that don't make sense", () => {
    const members = ["Ana", "Ben"];
    const bad = (expense: Partial<Expense>) => () =>
      computeBalances(members, [
        {
          description: "Test",
          amountCents: 100,
          paidBy: "Ana",
          split: even(["Ana", "Ben"]),
          ...expense,
        },
      ]);

    expect(bad({ amountCents: 0 })).toThrow();
    expect(bad({ amountCents: 10.5 })).toThrow();
    expect(bad({ amountCents: -100 })).toThrow();
    expect(bad({ paidBy: "Zoe" })).toThrow();
    expect(bad({ split: even([]) })).toThrow();
    expect(bad({ split: even(["Ana", "Zoe"]) })).toThrow();
    expect(bad({ split: even(["Ana", "Ana"]) })).toThrow();
    expect(bad({ split: { type: "exact", shares: [{ person: "Ben", amountCents: 99 }] } })).toThrow(
      '"Test": Amounts add up to $0.99 but the expense is $1.00',
    );
  });

  it("charges each person their exact share", () => {
    // Ana paid $20 for lunch: she had $12 of food and Ben had $8.
    const expenses: Expense[] = [
      {
        description: "Lunch",
        amountCents: 2000,
        paidBy: "Ana",
        split: {
          type: "exact",
          shares: [
            { person: "Ana", amountCents: 1200 },
            { person: "Ben", amountCents: 800 },
          ],
        },
      },
    ];
    const balances = computeBalances(["Ana", "Ben"], expenses);

    expect(balances.get("Ana")).toBe(800); // paid 20, owes 12 of it
    expect(balances.get("Ben")).toBe(-800);
  });
});

describe("settleUp", () => {
  it("needs no payments when everyone is even", () => {
    const balances = new Map([
      ["Ana", 0],
      ["Ben", 0],
    ]);
    expect(settleUp(balances)).toEqual([]);
  });

  it("collapses a chain of debts into one payment", () => {
    // Ana owes Ben $10 and Ben owes Cal $10, so Ana can pay Cal directly.
    const balances = new Map([
      ["Ana", -1000],
      ["Ben", 0],
      ["Cal", 1000],
    ]);
    expect(settleUp(balances)).toEqual([{ from: "Ana", to: "Cal", amountCents: 1000 }]);
  });

  it("settles a trip so that everyone ends at zero", () => {
    const members = ["Ana", "Ben", "Cal", "Dee"];
    const expenses: Expense[] = [
      { description: "Hotel", amountCents: 40000, paidBy: "Ana", split: even(members) },
      { description: "Gas", amountCents: 6000, paidBy: "Ben", split: even(members) },
      {
        description: "Dinner",
        amountCents: 9001,
        paidBy: "Cal",
        split: even(["Ben", "Cal", "Dee"]),
      },
    ];
    const balances = computeBalances(members, expenses);
    const payments = settleUp(balances);

    // Apply each payment and check that nobody is left owing anything.
    const after = new Map(balances);
    for (const p of payments) {
      expect(p.amountCents).toBeGreaterThan(0);
      after.set(p.from, after.get(p.from)! + p.amountCents);
      after.set(p.to, after.get(p.to)! - p.amountCents);
    }
    for (const balance of after.values()) {
      expect(balance).toBe(0);
    }

    // Greedy never needs more than n - 1 payments.
    expect(payments.length).toBeLessThanOrEqual(members.length - 1);
  });

  it("gives the same answer every time (ties broken by name)", () => {
    const balances = new Map([
      ["Ben", -500],
      ["Ana", -500],
      ["Cal", 1000],
    ]);
    expect(settleUp(balances)).toEqual([
      { from: "Ana", to: "Cal", amountCents: 500 },
      { from: "Ben", to: "Cal", amountCents: 500 },
    ]);
  });

  it("does not change the balances it was given", () => {
    const balances = new Map([
      ["Ana", -1000],
      ["Cal", 1000],
    ]);
    settleUp(balances);
    expect(balances.get("Ana")).toBe(-1000);
  });
});
