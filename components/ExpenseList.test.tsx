import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { addExpense, createGroup } from "@/lib/group";
import { ExpenseList } from "./ExpenseList";

describe("ExpenseList", () => {
  it("shows each expense with people's names, never their ids", () => {
    const empty = createGroup("Trip", ["Ana", "Ben"]);
    const [ana, ben] = empty.members.map((m) => m.id);
    const group = addExpense(empty, {
      description: "Pizza",
      amountCents: 2400,
      paidBy: ana,
      split: { type: "even", among: [ana, ben] },
    });

    const html = renderToStaticMarkup(<ExpenseList group={group} />);

    expect(html).toContain("Pizza");
    expect(html).toContain("$24.00");
    expect(html).toContain("Ana paid · Evenly: Ana, Ben");
    expect(html).not.toContain(ana);
  });

  it("says so when there are no expenses", () => {
    const html = renderToStaticMarkup(<ExpenseList group={createGroup("Trip", ["Ana"])} />);
    expect(html).toContain("No expenses yet.");
  });
});
