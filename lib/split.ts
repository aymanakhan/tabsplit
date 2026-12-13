// How one expense is divided between the people who shared it.
//
// A Split says HOW to divide; computeShares turns it into each person's exact
// share in cents. Every split type ends up as the same thing (a list of shares),
// so the balance code never needs to know which kind of split was used.

import { formatCents, splitEvenly } from "./money";

/** One person's part of an expense. */
export interface Share {
  person: string;
  amountCents: number;
}

/**
 * The ways an expense can be split. The `type` field tells them apart, so
 * TypeScript knows that a split with type "exact" has `shares`, not `among`.
 */
export type Split =
  | { type: "even"; among: string[] }
  | { type: "exact"; shares: Share[] };

/** Works out each person's share of `totalCents`. The shares always add up to the total. */
export function computeShares(totalCents: number, split: Split): Share[] {
  switch (split.type) {
    case "even": {
      checkPeople(split.among);
      const amounts = splitEvenly(totalCents, split.among.length);
      return split.among.map((person, i) => ({ person, amountCents: amounts[i] }));
    }
    case "exact": {
      checkPeople(split.shares.map((share) => share.person));
      for (const share of split.shares) {
        if (!Number.isInteger(share.amountCents) || share.amountCents < 0) {
          throw new Error(`${share.person}'s share must be a whole, non-negative number of cents`);
        }
      }
      const sharesTotal = split.shares.reduce((sum, share) => sum + share.amountCents, 0);
      if (sharesTotal !== totalCents) {
        throw new Error(
          `Shares add up to ${formatCents(sharesTotal)} but the expense is ${formatCents(totalCents)}`,
        );
      }
      return split.shares.map((share) => ({ ...share }));
    }
  }
}

function checkPeople(people: string[]): void {
  if (people.length === 0) {
    throw new Error("An expense must be split among at least one person");
  }
  if (new Set(people).size !== people.length) {
    throw new Error("An expense can't list the same person twice");
  }
}
