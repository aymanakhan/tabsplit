import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createGroup } from "@/lib/group";
import { SettleUpList } from "./SettleUpList";

describe("SettleUpList", () => {
  it("shows who pays whom by name, never by id", () => {
    const group = createGroup("Trip", ["Ana", "Ben", "Cal"]);
    const [ana, ben, cal] = group.members.map((m) => m.id);
    const payments = [
      { from: ben, to: ana, amountCents: 2000 },
      { from: cal, to: ana, amountCents: 550 },
    ];

    const html = renderToStaticMarkup(<SettleUpList group={group} payments={payments} />);

    expect(html.match(/<li/g)).toHaveLength(2);
    expect(html).toContain("Ben pays Ana");
    expect(html).toContain("$20.00");
    expect(html).toContain("Cal pays Ana");
    expect(html).toContain("$5.50");
    expect(html).not.toContain(ana);
  });

  it("says so when nobody owes anything", () => {
    const group = createGroup("Trip", ["Ana", "Ben"]);
    const html = renderToStaticMarkup(<SettleUpList group={group} payments={[]} />);
    expect(html).toContain("Everyone is settled up.");
  });
});
