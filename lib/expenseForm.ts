// Turns what someone typed into the add-expense form into an Expense.
//
// Form fields hold text, but an Expense needs an amount in cents. Keeping this step out of the
// React component means every rule here can be tested without a browser.

import { toCents } from "./money";
import type { Expense } from "./settle";

/** The form's fields, exactly as the person filled them in. */
export interface ExpenseFields {
  description: string;
  /** Dollars as typed, like "12.50". */
  amount: string;
  /** The id of the member who paid. */
  paidBy: string;
  /** The ids of the members splitting it evenly. */
  among: string[];
}

/** Checks the fields and builds the expense. Throws an error with a message to show the person. */
export function readExpense(fields: ExpenseFields): Expense {
  const description = fields.description.trim();
  if (description === "") {
    throw new Error("Say what the expense was for");
  }
  if (fields.amount.trim() === "") {
    throw new Error("Enter an amount, like 12.50");
  }
  const amountCents = toCents(fields.amount);
  if (amountCents === 0) {
    throw new Error("The amount must be more than $0");
  }
  if (fields.among.length === 0) {
    throw new Error("Pick at least one person to split with");
  }
  return {
    description,
    amountCents,
    paidBy: fields.paidBy,
    split: { type: "even", among: fields.among },
  };
}
