// A group is a set of people who share costs, like roommates or friends on a trip.
//
// Members are identified by an id, not by their name: names can change ("Alex" -> "Alex K."),
// but an id never does, so expenses keep pointing at the right person.
//
// Every function here returns a NEW group and never changes the one it was given.
// That makes changes easy to test, and it's what React expects later: it notices
// new state by seeing a new object.

import { computeBalances, settleUp, type Expense, type Payment } from "./settle";
import { computeShares } from "./split";

export interface Member {
  id: string;
  name: string;
}

export interface Group {
  /** Identifies the group in its page's address: /groups/<id>. */
  id: string;
  name: string;
  members: Member[];
  /** Each expense's paidBy and split refer to member ids. */
  expenses: Expense[];
}

/** Makes a new group. The group and every member get a fresh, unique id. */
export function createGroup(name: string, memberNames: string[]): Group {
  const groupName = name.trim();
  if (groupName === "") {
    throw new Error("A group needs a name");
  }

  let group: Group = { id: crypto.randomUUID(), name: groupName, members: [], expenses: [] };
  for (const memberName of memberNames) {
    group = addMember(group, memberName);
  }
  return group;
}

export function addMember(group: Group, name: string): Group {
  const member: Member = { id: crypto.randomUUID(), name: checkName(group, name) };
  return { ...group, members: [...group.members, member] };
}

/** Renames a member. Their expenses don't change, because those point at the id. */
export function renameMember(group: Group, memberId: string, newName: string): Group {
  findMember(group, memberId);
  const name = checkName(group, newName, memberId);
  return {
    ...group,
    members: group.members.map((m) => (m.id === memberId ? { ...m, name } : m)),
  };
}

/** Removes a member, but only if no expense mentions them (otherwise balances would break). */
export function removeMember(group: Group, memberId: string): Group {
  const member = findMember(group, memberId);
  const usedIn = group.expenses.find((e) => peopleIn(e).includes(memberId));
  if (usedIn !== undefined) {
    throw new Error(`Can't remove ${member.name}: they're part of "${usedIn.description}"`);
  }
  return { ...group, members: group.members.filter((m) => m.id !== memberId) };
}

/** Adds an expense after checking it the same way the balance code does. */
export function addExpense(group: Group, expense: Expense): Group {
  computeBalances(memberIds(group), [expense]); // throws if the expense doesn't make sense
  return { ...group, expenses: [...group.expenses, expense] };
}

/** Everyone's balance and the payments that settle the group, both keyed by member id. */
export function settleGroup(group: Group): { balances: Map<string, number>; payments: Payment[] } {
  const balances = computeBalances(memberIds(group), group.expenses);
  return { balances, payments: settleUp(balances) };
}

/** How much the group has spent altogether, in cents. */
export function totalSpent(group: Group): number {
  return group.expenses.reduce((sum, expense) => sum + expense.amountCents, 0);
}

/** Looks up a member by id and throws if there isn't one. */
export function findMember(group: Group, memberId: string): Member {
  const member = group.members.find((m) => m.id === memberId);
  if (member === undefined) {
    throw new Error(`No member with id "${memberId}" in ${group.name}`);
  }
  return member;
}

function memberIds(group: Group): string[] {
  return group.members.map((m) => m.id);
}

/** The ids of everyone an expense involves: who paid, and everyone who owes a share. */
function peopleIn(expense: Expense): string[] {
  const shares = computeShares(expense.amountCents, expense.split);
  return [expense.paidBy, ...shares.map((s) => s.person)];
}

/**
 * Trims a member name and checks it's usable: not empty, and not already taken in this group.
 * Names are compared ignoring case, so "ana" and "Ana" can't both join: people need to tell
 * members apart on screen. `exceptId` lets a member keep their own name when renamed.
 */
function checkName(group: Group, name: string, exceptId?: string): string {
  const trimmed = name.trim();
  if (trimmed === "") {
    throw new Error("A member needs a name");
  }
  const taken = group.members.some(
    (m) => m.id !== exceptId && m.name.toLowerCase() === trimmed.toLowerCase(),
  );
  if (taken) {
    throw new Error(`${group.name} already has a member named ${trimmed}`);
  }
  return trimmed;
}
