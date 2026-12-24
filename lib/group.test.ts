import { describe, expect, it } from "vitest";
import {
  addExpense,
  addMember,
  createGroup,
  findMember,
  removeMember,
  renameMember,
  settleGroup,
  totalSpent,
  type Group,
} from "./group";
import type { Expense } from "./settle";

/** A small group to start each test from: Ana and Ben. */
function roommates(): { group: Group; ana: string; ben: string } {
  const group = createGroup("Apartment 4B", ["Ana", "Ben"]);
  const [ana, ben] = group.members.map((m) => m.id);
  return { group, ana, ben };
}

function lunch(paidBy: string, among: string[]): Expense {
  return { description: "Lunch", amountCents: 2000, paidBy, split: { type: "even", among } };
}

describe("createGroup", () => {
  it("gives every member a unique id and trims names", () => {
    const group = createGroup("  Ski trip ", [" Ana", "Ben ", "Cal"]);

    expect(group.name).toBe("Ski trip");
    expect(group.id).not.toBe(createGroup("Ski trip", []).id); // same name, still a different group
    expect(group.members.map((m) => m.name)).toEqual(["Ana", "Ben", "Cal"]);
    expect(new Set(group.members.map((m) => m.id)).size).toBe(3);
    expect(group.expenses).toEqual([]);
  });

  it("rejects an empty group name, empty member names and repeated names", () => {
    expect(() => createGroup("  ", ["Ana"])).toThrow("A group needs a name");
    expect(() => createGroup("Trip", ["Ana", " "])).toThrow("A member needs a name");
    expect(() => createGroup("Trip", ["Ana", "ana"])).toThrow(
      "Trip already has a member named ana",
    );
  });
});

describe("totalSpent", () => {
  it("adds up every expense, and is 0 for a new group", () => {
    const { group, ana, ben } = roommates();
    expect(totalSpent(group)).toBe(0);

    const withLunches = [lunch(ana, [ana, ben]), lunch(ben, [ana])].reduce(addExpense, group);
    expect(totalSpent(withLunches)).toBe(4000);
  });
});

describe("changing a group", () => {
  it("never changes the group it was given", () => {
    const { group, ana, ben } = roommates();

    const bigger = addMember(group, "Cal");
    const renamed = renameMember(group, ana, "Ana K.");
    const withLunch = addExpense(group, lunch(ana, [ana, ben]));

    expect(group.members.map((m) => m.name)).toEqual(["Ana", "Ben"]);
    expect(group.expenses).toEqual([]);
    expect(bigger.members).toHaveLength(3);
    expect(findMember(renamed, ana).name).toBe("Ana K.");
    expect(withLunch.expenses).toHaveLength(1);
  });

  it("keeps expenses pointing at the right person after a rename", () => {
    const { group, ana, ben } = roommates();
    const renamed = renameMember(addExpense(group, lunch(ana, [ana, ben])), ana, "Ana K.");

    const { balances } = settleGroup(renamed);
    expect(findMember(renamed, ana).name).toBe("Ana K.");
    expect(balances.get(ana)).toBe(1000);
  });

  it("lets a member be renamed to a different capitalization of their own name", () => {
    const { group, ana } = roommates();
    expect(findMember(renameMember(group, ana, "ANA"), ana).name).toBe("ANA");
  });

  it("rejects a rename to someone else's name, or of a member who doesn't exist", () => {
    const { group, ana } = roommates();
    expect(() => renameMember(group, ana, "ben")).toThrow();
    expect(() => renameMember(group, "no-such-id", "Zoe")).toThrow();
  });
});

describe("removeMember", () => {
  it("removes a member who has no expenses", () => {
    const { group, ben } = roommates();
    expect(removeMember(group, ben).members.map((m) => m.name)).toEqual(["Ana"]);
  });

  it("refuses to remove someone who paid for or shared an expense", () => {
    const { group, ana, ben } = roommates();
    const withLunch = addExpense(group, lunch(ana, [ana, ben]));

    expect(() => removeMember(withLunch, ana)).toThrow(`Can't remove Ana: they're part of "Lunch"`);
    expect(() => removeMember(withLunch, ben)).toThrow(`Can't remove Ben: they're part of "Lunch"`);
  });
});

describe("addExpense", () => {
  it("rejects an expense that mentions someone outside the group", () => {
    const { group, ana } = roommates();
    expect(() => addExpense(group, lunch(ana, [ana, "stranger"]))).toThrow();
    expect(() => addExpense(group, lunch("stranger", [ana]))).toThrow();
  });
});

describe("settleGroup", () => {
  it("works out balances and payments by member id", () => {
    const { group, ana, ben } = roommates();
    const { balances, payments } = settleGroup(addExpense(group, lunch(ana, [ana, ben])));

    expect(balances.get(ana)).toBe(1000);
    expect(balances.get(ben)).toBe(-1000);
    expect(payments).toEqual([{ from: ben, to: ana, amountCents: 1000 }]);
  });
});
