// Turns what someone typed into the add-expense form into an Expense.
//
// Form fields hold text, but an Expense needs an amount in cents. Keeping this step out of the
// React component means every rule here can be tested without a browser.

import { toCents } from "./money";
import type { Expense } from "./settle";
import type { Split } from "./split";

/** What was typed next to one person's name: dollars, a percentage or a number of shares. */
export interface TypedPart {
  person: string;
  text: string;
}

/** The form's fields, exactly as the person filled them in. */
export interface ExpenseFields {
  description: string;
  /** Dollars as typed, like "12.50". */
  amount: string;
  /** The id of the member who paid. */
  paidBy: string;
  splitType: Split["type"];
  /** The ids of the members ticked. Only used by an even split. */
  among: string[];
  /** One entry per member. Used by every split type except even. */
  parts: TypedPart[];
}

/**
 * Checks the fields and builds the expense. Throws an error with a message to show the person.
 * Whether the parts add up to the total is checked later, by computeShares.
 */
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
  return { description, amountCents, paidBy: fields.paidBy, split: readSplit(fields) };
}

function readSplit({ splitType, among, parts }: ExpenseFields): Split {
  switch (splitType) {
    case "even":
      if (among.length === 0) {
        throw new Error("Pick at least one person to split with");
      }
      return { type: "even", among };
    case "exact": {
      const shares = readParts(parts, toCents);
      return {
        type: "exact",
        shares: shares.map(({ person, value }) => ({ person, amountCents: value })),
      };
    }
    case "percent": {
      const percents = readParts(parts, toWholeNumber);
      return {
        type: "percent",
        percents: percents.map(({ person, value }) => ({ person, weight: value })),
      };
    }
    case "shares": {
      const weights = readParts(parts, toWholeNumber);
      return {
        type: "shares",
        weights: weights.map(({ person, value }) => ({ person, weight: value })),
      };
    }
  }
}

/** Reads each person's number with `read`, leaving out anyone whose box is blank or zero. */
function readParts(
  parts: TypedPart[],
  read: (text: string) => number,
): { person: string; value: number }[] {
  const included = parts
    .filter(({ text }) => text.trim() !== "")
    .map(({ person, text }) => ({ person, value: read(text) }))
    .filter(({ value }) => value > 0);
  if (included.length === 0) {
    throw new Error("Fill in a number for at least one person");
  }
  return included;
}

function toWholeNumber(text: string): number {
  if (!/^\d+$/.test(text.trim())) {
    throw new Error(`"${text}" is not a whole number`);
  }
  return Number(text);
}
