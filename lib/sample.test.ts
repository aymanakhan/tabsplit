import { describe, expect, it } from "vitest";
import { settleGroup } from "./group";
import { findSampleGroup, sampleGroups } from "./sample";

describe("sampleGroups", () => {
  it("use every kind of split", () => {
    const expenses = sampleGroups.flatMap((group) => group.expenses);
    const types = new Set(expenses.map((e) => e.split.type));
    expect(types).toEqual(new Set(["even", "exact", "percent", "shares"]));
  });

  it("have different ids, so each one gets its own page", () => {
    const ids = sampleGroups.map((group) => group.id);
    expect(new Set(ids).size).toBe(sampleGroups.length);
  });

  it("settle cleanly: balances add up to zero", () => {
    for (const group of sampleGroups) {
      const { balances } = settleGroup(group);
      const total = [...balances.values()].reduce((sum, b) => sum + b, 0);
      expect(total).toBe(0);
    }
  });
});

describe("findSampleGroup", () => {
  it("finds a group by id, and gives undefined for an unknown one", () => {
    expect(findSampleGroup("lake-weekend")?.name).toBe("Lake weekend");
    expect(findSampleGroup("nope")).toBeUndefined();
  });
});
