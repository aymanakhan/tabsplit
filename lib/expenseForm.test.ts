import { describe, expect, it } from "vitest";
import { readExpense, type ExpenseFields } from "./expenseForm";

const pizza: ExpenseFields = {
  description: "Pizza",
  amount: "24.50",
  paidBy: "ana",
  among: ["ana", "ben"],
};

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
});
