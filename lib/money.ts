// Money helpers.
//
// All money in tabsplit is stored as a whole number of CENTS, never as a decimal
// number of dollars. Computers store decimals like 0.1 approximately, so
// 0.1 + 0.2 === 0.30000000000000004 in JavaScript. With cents, 10 + 20 === 30 exactly.

/** Turns a dollar string typed by a user ("12", "12.5", "12.50") into cents (1250). */
export function toCents(dollars: string): number {
  const trimmed = dollars.trim();

  // Digits, then optionally a dot followed by one or two digits.
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(trimmed);
  if (match === null) {
    throw new Error(`"${dollars}" is not a valid amount`);
  }

  const wholeDollars = Number(match[1]);
  // "5" -> 50 cents, "05" -> 5 cents, no decimal part -> 0 cents.
  const centsPart = match[2] === undefined ? 0 : Number(match[2].padEnd(2, "0"));

  return wholeDollars * 100 + centsPart;
}

/** Turns cents back into a dollar string for display: 1250 -> "$12.50", -300 -> "-$3.00". */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const dollars = Math.floor(absolute / 100);
  const remainder = absolute % 100;
  return `${sign}$${dollars}.${String(remainder).padStart(2, "0")}`;
}

/**
 * Splits a total into `count` shares that add up to exactly the total.
 * $10.00 among 3 people -> [334, 333, 333]: the leftover pennies go to the first people.
 */
export function splitEvenly(totalCents: number, count: number): number[] {
  if (!Number.isInteger(totalCents) || totalCents < 0) {
    throw new Error("Total must be a whole, non-negative number of cents");
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error("Must split among at least one person");
  }

  const baseShare = Math.floor(totalCents / count);
  const leftoverPennies = totalCents % count;

  const shares: number[] = [];
  for (let i = 0; i < count; i++) {
    shares.push(i < leftoverPennies ? baseShare + 1 : baseShare);
  }
  return shares;
}

/**
 * Splits a total in proportion to whole-number weights, so the shares add up to exactly the total.
 * $10.00 by weights [2, 1] -> [667, 333]. Percentages are weights too: [60, 40].
 *
 * Uses the largest remainder method: everyone gets their exact share rounded down, then the
 * leftover pennies go one each to the people whose share lost the most in rounding.
 */
export function splitByWeights(totalCents: number, weights: number[]): number[] {
  if (!Number.isInteger(totalCents) || totalCents < 0) {
    throw new Error("Total must be a whole, non-negative number of cents");
  }
  if (weights.some((weight) => !Number.isInteger(weight) || weight < 0)) {
    throw new Error("Weights must be whole, non-negative numbers");
  }
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum === 0) {
    throw new Error("At least one weight must be more than zero");
  }

  // Each exact share is totalCents * weight / weightSum. Using whole-number division with a
  // remainder keeps the math exact: no floating-point fractions are ever created.
  const parts = weights.map((weight, index) => {
    const remainder = (totalCents * weight) % weightSum;
    return { index, remainder, cents: (totalCents * weight - remainder) / weightSum };
  });

  const roundedTotal = parts.reduce((sum, part) => sum + part.cents, 0);
  const leftoverPennies = totalCents - roundedTotal;

  // Biggest remainder first. Ties go to whoever comes first, so the result is always the same.
  const byRemainder = [...parts].sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let i = 0; i < leftoverPennies; i++) {
    byRemainder[i].cents += 1;
  }

  return parts.map((part) => part.cents);
}
