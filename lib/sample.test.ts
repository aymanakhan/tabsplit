import { describe, expect, it } from "vitest";
import { settleGroup } from "./group";
import { sampleGroup } from "./sample";

describe("sampleGroup", () => {
  it("uses every kind of split", () => {
    const types = new Set(sampleGroup.expenses.map((e) => e.split.type));
    expect(types).toEqual(new Set(["even", "exact", "percent", "shares"]));
  });

  it("settles cleanly: balances add up to zero", () => {
    const { balances } = settleGroup(sampleGroup);
    const total = [...balances.values()].reduce((sum, b) => sum + b, 0);
    expect(total).toBe(0);
  });
});
