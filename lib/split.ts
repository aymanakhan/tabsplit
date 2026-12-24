// How one expense is divided between the people who shared it.
//
// A Split says HOW to divide; computeShares turns it into each person's exact
// share in cents. Every split type ends up as the same thing (a list of shares),
// so the balance code never needs to know which kind of split was used.

import { formatCents, isWholeCents, splitByWeights, splitEvenly } from "./money";

/** One person's part of an expense. */
export interface Share {
  person: string;
  amountCents: number;
}

/** How big one person's part is compared with everyone else's: a percentage, or a number of shares. */
export interface Weight {
  person: string;
  weight: number;
}

/**
 * The ways an expense can be split. The `type` field tells them apart, so
 * TypeScript knows that a split with type "exact" has `shares`, not `among`.
 */
export type Split =
  | { type: "even"; among: string[] }
  | { type: "exact"; shares: Share[] }
  | { type: "percent"; percents: Weight[] } // weights are percentages that add up to 100
  | { type: "shares"; weights: Weight[] }; // "2 shares for Ana, 1 for Ben"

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
        if (!isWholeCents(share.amountCents)) {
          throw new Error(`${share.person}'s share must be a whole, non-negative number of cents`);
        }
      }
      const sharesTotal = split.shares.reduce((sum, share) => sum + share.amountCents, 0);
      if (sharesTotal !== totalCents) {
        throw new Error(
          `Amounts add up to ${formatCents(sharesTotal)} but the expense is ${formatCents(totalCents)}`,
        );
      }
      return split.shares.map((share) => ({ ...share }));
    }
    case "percent": {
      const percentTotal = split.percents.reduce((sum, p) => sum + p.weight, 0);
      if (percentTotal !== 100) {
        throw new Error(`Percentages add up to ${percentTotal}% but must add up to 100%`);
      }
      return sharesByWeight(totalCents, split.percents);
    }
    case "shares":
      return sharesByWeight(totalCents, split.weights);
  }
}

/** Percentages and shares work the same way: each person pays in proportion to their weight. */
function sharesByWeight(totalCents: number, weights: Weight[]): Share[] {
  checkPeople(weights.map((w) => w.person));
  const numbers = weights.map((w) => w.weight);
  const amounts = splitByWeights(totalCents, numbers);
  return weights.map((w, i) => ({ person: w.person, amountCents: amounts[i] }));
}

function checkPeople(people: string[]): void {
  if (people.length === 0) {
    throw new Error("An expense must be split among at least one person");
  }
  if (new Set(people).size !== people.length) {
    throw new Error("An expense can't list the same person twice");
  }
}

/**
 * A short description of a split for showing on screen, like "Evenly: Ana, Ben".
 * `nameOf` turns whatever identifies a person (a name or a member id) into the name to show.
 */
export function describeSplit(split: Split, nameOf: (person: string) => string): string {
  switch (split.type) {
    case "even":
      return `Evenly: ${split.among.map(nameOf).join(", ")}`;
    case "exact":
      return `By amount: ${split.shares.map((s) => `${nameOf(s.person)} ${formatCents(s.amountCents)}`).join(", ")}`;
    case "percent":
      return `By percent: ${split.percents.map((p) => `${nameOf(p.person)} ${p.weight}%`).join(", ")}`;
    case "shares":
      return `By shares: ${split.weights.map((w) => `${nameOf(w.person)} ${w.weight}`).join(", ")}`;
  }
}
