// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { createGroup } from "@/lib/group";
import { GroupView } from "./GroupView";

// These tests use the page the way a person would: find a field by its label, type, click.
afterEach(cleanup);

function renderTrip() {
  render(<GroupView initialGroup={createGroup("Trip", ["Ana", "Ben", "Cal"])} />);
  return userEvent.setup();
}

const descriptionField = () => screen.getByLabelText<HTMLInputElement>("What was it for?");
const amountField = () => screen.getByLabelText<HTMLInputElement>("Amount ($)");
const splitTypeField = () => screen.getByLabelText("How to split it");
const submit = () => screen.getByRole("button", { name: "Add expense" });

describe("settling up", () => {
  it("works out new payments each time an expense is added", async () => {
    const user = renderTrip();
    expect(screen.getByText("Everyone is settled up.")).toBeDefined();

    await user.type(descriptionField(), "Hotel");
    await user.type(amountField(), "90");
    await user.click(submit()); // Ana paid, split three ways

    expect(screen.getByText("Ben pays Ana")).toBeDefined();
    expect(screen.getByText("Cal pays Ana")).toBeDefined();
    expect(screen.queryByText("Everyone is settled up.")).toBeNull();

    // Ben pays the same amount for the same people, so only Cal still owes money.
    await user.type(descriptionField(), "Car");
    await user.type(amountField(), "90");
    await user.selectOptions(screen.getByLabelText("Paid by"), "Ben");
    await user.click(submit());

    expect(screen.queryByText("Ben pays Ana")).toBeNull();
    expect(screen.getByText("Cal pays Ana")).toBeDefined();
    expect(screen.getByText("Cal pays Ben")).toBeDefined();
  });
});

describe("adding an expense", () => {
  it("shows the expense, updates the balances and clears the form", async () => {
    const user = renderTrip();

    await user.type(descriptionField(), "Pizza");
    await user.type(amountField(), "24");
    await user.selectOptions(screen.getByLabelText("Paid by"), "Ben");
    await user.click(screen.getByLabelText("Cal")); // Cal didn't have any
    await user.click(submit());

    expect(screen.getByText("Pizza")).toBeDefined();
    expect(screen.getByText("Ben paid · Evenly: Ana, Ben")).toBeDefined();
    expect(screen.getByText("owes $12.00")).toBeDefined();
    expect(screen.getByText("is owed $12.00")).toBeDefined();
    expect(screen.getByText("Ana pays Ben")).toBeDefined();
    expect(descriptionField().value).toBe("");
    expect(amountField().value).toBe("");
  });

  it("keeps people in the group's order after unticking and ticking someone", async () => {
    const user = renderTrip();

    await user.click(screen.getByLabelText("Ana"));
    await user.click(screen.getByLabelText("Ana"));
    await user.type(descriptionField(), "Taxi");
    await user.type(amountField(), "10");
    await user.click(submit());

    expect(screen.getByText("Ana paid · Evenly: Ana, Ben, Cal")).toBeDefined();
  });

  it("explains a bad amount, keeps what was typed, and recovers once it's fixed", async () => {
    const user = renderTrip();

    await user.type(descriptionField(), "Pizza");
    await user.type(amountField(), "12.345");
    await user.click(submit());

    expect(screen.getByRole("alert").textContent).toBe('"12.345" is not a valid amount');
    expect(screen.getByText("No expenses yet.")).toBeDefined();
    expect(amountField().value).toBe("12.345");

    await user.clear(amountField());
    await user.type(amountField(), "12.34");
    await user.click(submit());

    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Pizza")).toBeDefined();
  });
});

describe("choosing how to split", () => {
  it("splits by percent, leaving out anyone left blank, then clears the numbers", async () => {
    const user = renderTrip();

    await user.type(descriptionField(), "Rent");
    await user.type(amountField(), "100");
    await user.selectOptions(splitTypeField(), "By percent");
    await user.type(screen.getByLabelText("Ana"), "60");
    await user.type(screen.getByLabelText("Cal"), "40");
    await user.click(submit());

    expect(screen.getByText("Ana paid · By percent: Ana 60%, Cal 40%")).toBeDefined();
    expect(screen.getByText("Cal pays Ana")).toBeDefined();
    expect(screen.queryByText("Ben pays Ana")).toBeNull();
    expect(screen.getByLabelText<HTMLInputElement>("Ana").value).toBe("");
  });

  it("splits by shares", async () => {
    const user = renderTrip();

    await user.type(descriptionField(), "Cabin");
    await user.type(amountField(), "90");
    await user.selectOptions(splitTypeField(), "By shares");
    await user.type(screen.getByLabelText("Ana"), "2");
    await user.type(screen.getByLabelText("Ben"), "1");
    await user.click(submit());

    expect(screen.getByText("Ana paid · By shares: Ana 2, Ben 1")).toBeDefined();
    expect(screen.getByText("owes $30.00")).toBeDefined();
  });

  it("explains amounts that don't add up, and keeps them to be fixed", async () => {
    const user = renderTrip();

    await user.type(descriptionField(), "Lunch");
    await user.type(amountField(), "20");
    await user.selectOptions(splitTypeField(), "By amount");
    await user.type(screen.getByLabelText("Ana"), "12");
    await user.type(screen.getByLabelText("Ben"), "7");
    await user.click(submit());

    expect(screen.getByRole("alert").textContent).toBe(
      `"Lunch": Amounts add up to $19.00 but the expense is $20.00`,
    );
    expect(screen.getByLabelText<HTMLInputElement>("Ana").value).toBe("12");

    await user.clear(screen.getByLabelText("Ben"));
    await user.type(screen.getByLabelText("Ben"), "8");
    await user.click(submit());

    expect(screen.getByText("Ana paid · By amount: Ana $12.00, Ben $8.00")).toBeDefined();
  });

  it("starts with empty boxes after switching to another kind of split", async () => {
    const user = renderTrip();

    await user.selectOptions(splitTypeField(), "By amount");
    await user.type(screen.getByLabelText("Ana"), "12.50");
    await user.selectOptions(splitTypeField(), "By percent");

    expect(screen.getByLabelText<HTMLInputElement>("Ana").value).toBe("");
  });
});
