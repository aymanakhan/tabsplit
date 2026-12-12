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
