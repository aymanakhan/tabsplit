import { describe, expect, it } from "vitest";
import { readExpense, type ExpenseFields } from "./expenseForm";

const pizza: ExpenseFields = {
  description: "Pizza",
  amount: "24.50",
  paidBy: "ana",
  splitType: "even",
  among: ["ana", "ben"],
  parts: [],
};

/** What the form holds when these were typed next to Ana, Ben and Cal. */
function typed(ana: string, ben: string, cal: string) {
  return [
    { person: "ana", text: ana },
    { person: "ben", text: ben },
    { person: "cal", text: cal },
  ];
}

describe("readExpense", () => {
  it("turns the typed fields into an expense in cents", () => {
    expect(readExpense(pizza)).toEqual({
      description: "Pizza",
      amountCents: 2450,
      paidBy: "ana",
      split: { type: "even", among: ["ana", "ben"] },
    });
  });

  it("trims spaces around the description", () => {
    expect(readExpense({ ...pizza, description: "  Pizza " }).description).toBe("Pizza");
  });

  it("needs a description", () => {
    expect(() => readExpense({ ...pizza, description: "  " })).toThrow("what the expense was for");
  });

  it("explains what's wrong with a bad amount", () => {
    expect(() => readExpense({ ...pizza, amount: "" })).toThrow("Enter an amount");
    expect(() => readExpense({ ...pizza, amount: "abc" })).toThrow('"abc" is not a valid amount');
    expect(() => readExpense({ ...pizza, amount: "0.00" })).toThrow("more than $0");
  });

  it("needs at least one person to split with", () => {
    expect(() => readExpense({ ...pizza, among: [] })).toThrow("at least one person");
  });

  it("reads exact amounts as cents, leaving out blanks and zeros", () => {
    const fields: ExpenseFields = {
      ...pizza,
      splitType: "exact",
      parts: typed("24.50", " ", "0"),
    };
    expect(readExpense(fields).split).toEqual({
      type: "exact",
      shares: [{ person: "ana", amountCents: 2450 }],
    });
  });

  it("reads percentages and shares as whole numbers", () => {
    const parts = typed("60", "", "40");
    const weights = [
      { person: "ana", weight: 60 },
      { person: "cal", weight: 40 },
    ];
    expect(readExpense({ ...pizza, splitType: "percent", parts }).split).toEqual({
      type: "percent",
      percents: weights,
    });
    expect(readExpense({ ...pizza, splitType: "shares", parts }).split).toEqual({
      type: "shares",
      weights,
    });
  });

  it("explains what's wrong with a person's number", () => {
    const read = (splitType: ExpenseFields["splitType"], ana: string) => () =>
      readExpense({ ...pizza, splitType, parts: typed(ana, "", "") });

    expect(read("exact", "abc")).toThrow('"abc" is not a valid amount');
    expect(read("percent", "33.3")).toThrow('"33.3" is not a whole number');
    expect(read("shares", "-1")).toThrow('"-1" is not a whole number');
    expect(read("shares", "")).toThrow("at least one person");
    expect(read("exact", "0")).toThrow("at least one person");
  });
});
