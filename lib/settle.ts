// The core of tabsplit: given who paid for what, work out who owes whom.
//
// Step 1 (computeBalances): add up each person's net balance.
//   Positive balance = the group owes them money. Negative = they owe the group.
// Step 2 (settleUp): turn those balances into a short list of payments.

import { isWholeCents } from "./money";
import { computeShares, type Share, type Split } from "./split";

/**
 * People are plain strings here, so this code works with names (as in the tests) or with
 * member ids (as a Group uses, see group.ts). It only needs each person to have one unique key.
 */
export interface Expense {
  description: string;
  amountCents: number;
  paidBy: string;
  split: Split;
}

export interface Payment {
  from: string;
  to: string;
  amountCents: number;
}

/** Works out each member's net balance in cents. All balances always add up to 0. */
export function computeBalances(members: string[], expenses: Expense[]): Map<string, number> {
  const balances = new Map<string, number>();
  for (const member of members) {
    balances.set(member, 0);
  }

  for (const expense of expenses) {
    const shares = checkExpense(expense, balances);

    // The payer fronted the whole amount, so the group owes them that much...
    addTo(balances, expense.paidBy, expense.amountCents);

    // ...and everyone who shared it (possibly including the payer) owes their share.
    for (const share of shares) {
      addTo(balances, share.person, -share.amountCents);
    }
  }

  return balances;
}

/**
 * Turns balances into payments that settle everyone up.
 *
 * Greedy approach: repeatedly have the person who owes the MOST pay the person
 * who is owed the MOST, as much as possible. Each payment fully settles at least
 * one person, so a group of n people needs at most n - 1 payments.
 *
 * (Finding the absolute minimum number of payments is a much harder problem
 * (NP-hard), so real apps use a greedy approach like this one.)
 */
export function settleUp(balances: Map<string, number>): Payment[] {
  const debtors: { name: string; amount: number }[] = [];
  const creditors: { name: string; amount: number }[] = [];

  for (const [name, balance] of balances) {
    if (balance < 0) debtors.push({ name, amount: -balance });
    if (balance > 0) creditors.push({ name, amount: balance });
  }

  const payments: Payment[] = [];

  while (debtors.length > 0 && creditors.length > 0) {
    // Biggest amounts first. Ties are broken by name so the result is always the same.
    debtors.sort(byAmountThenName);
    creditors.sort(byAmountThenName);

    const debtor = debtors[0];
    const creditor = creditors[0];
    const amount = Math.min(debtor.amount, creditor.amount);

    payments.push({ from: debtor.name, to: creditor.name, amountCents: amount });

    debtor.amount -= amount;
    creditor.amount -= amount;
    if (debtor.amount === 0) debtors.shift();
    if (creditor.amount === 0) creditors.shift();
  }

  return payments;
}

function byAmountThenName(
  a: { name: string; amount: number },
  b: { name: string; amount: number },
): number {
  if (b.amount !== a.amount) return b.amount - a.amount;
  return a.name.localeCompare(b.name);
}

function addTo(balances: Map<string, number>, member: string, cents: number): void {
  balances.set(member, (balances.get(member) ?? 0) + cents);
}

/** Checks an expense against the group and returns each person's share. Throws if anything is off. */
function checkExpense(expense: Expense, balances: Map<string, number>): Share[] {
  if (!isWholeCents(expense.amountCents) || expense.amountCents === 0) {
    throw new Error(`"${expense.description}" must have a positive amount in whole cents`);
  }
  if (!balances.has(expense.paidBy)) {
    throw new Error(`"${expense.paidBy}" is not in this group`);
  }

  let shares: Share[];
  try {
    shares = computeShares(expense.amountCents, expense.split);
  } catch (error) {
    // Say which expense was wrong, then pass the reason along.
    throw new Error(`"${expense.description}": ${(error as Error).message}`);
  }

  for (const share of shares) {
    if (!balances.has(share.person)) {
      throw new Error(`"${share.person}" is not in this group`);
    }
  }
  return shares;
}
