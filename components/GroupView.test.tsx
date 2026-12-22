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
