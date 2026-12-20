import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createGroup } from "@/lib/group";
import { BalanceList, describeBalance } from "./BalanceList";

describe("describeBalance", () => {
  it("says who is owed, who owes, and who is settled", () => {
    expect(describeBalance(1250)).toBe("is owed $12.50");
    expect(describeBalance(-300)).toBe("owes $3.00");
    expect(describeBalance(0)).toBe("settled up");
  });
});

describe("BalanceList", () => {
  it("shows one row per member, with their name and balance", () => {
    const group = createGroup("Trip", ["Ana", "Ben", "Cal"]);
    const [ana, ben] = group.members.map((m) => m.id);
    const balances = new Map([
      [ana, 1000],
      [ben, -1000],
    ]);

    const html = renderToStaticMarkup(<BalanceList group={group} balances={balances} />);

    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html).toContain("Ana");
    expect(html).toContain("is owed $10.00");
    expect(html).toContain("owes $10.00");
    expect(html).toContain("settled up"); // Cal has no balance entry, so he counts as 0
  });
});
