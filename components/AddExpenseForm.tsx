"use client";

import { useState, type SubmitEvent } from "react";
import { readExpense } from "@/lib/expenseForm";
import type { Member } from "@/lib/group";
import type { Expense } from "@/lib/settle";
import type { Split } from "@/lib/split";

interface AddExpenseFormProps {
  members: Member[];
  /** Called with the new expense. If it throws, the form shows the error's message. */
  onAdd: (expense: Expense) => void;
}

// text-base is 16px: iPhones zoom the page in when you tap a field with smaller text.
// min-h-11 is 44px, a comfortable size to tap with a finger.
const inputStyle =
  "mt-1 block min-h-11 w-full rounded-md border border-zinc-300 bg-transparent px-3 text-base font-normal dark:border-zinc-700";

/** What to ask each person's box for. An even split isn't here: it has checkboxes instead. */
const partsLabels = {
  exact: "Each person's amount ($)",
  percent: "Each person's percentage (%)",
  shares: "Each person's number of shares",
};

/** A form for adding an expense, split in any of the four ways. */
export function AddExpenseForm({ members, onAdd }: AddExpenseFormProps) {
  const memberIds = members.map((member) => member.id);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState(memberIds[0]);
  const [splitType, setSplitType] = useState<Split["type"]>("even");
  const [among, setAmong] = useState(memberIds); // everyone shares it unless unticked
  const [typedParts, setTypedParts] = useState<Record<string, string>>({}); // text by member id
  const [error, setError] = useState("");

  function toggle(memberId: string) {
    if (among.includes(memberId)) {
      setAmong(among.filter((id) => id !== memberId));
    } else {
      // Filtering the full list keeps people in the group's order, however they were ticked.
      setAmong(memberIds.filter((id) => id === memberId || among.includes(id)));
    }
  }

  function changeSplitType(newType: Split["type"]) {
    setSplitType(newType);
    setTypedParts({}); // "12.50" typed as dollars makes no sense as a percentage
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    try {
      const parts = memberIds.map((id) => ({ person: id, text: typedParts[id] ?? "" }));
      onAdd(readExpense({ description, amount, paidBy, splitType, among, parts }));
    } catch (problem) {
      setError((problem as Error).message);
      return; // keep what they typed so they can fix it
    }
    setDescription("");
    setAmount("");
    setTypedParts({});
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block text-sm font-medium">
        What was it for?
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className={inputStyle}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block text-sm font-medium">
          Amount ($)
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="decimal"
            placeholder="12.50"
            className={inputStyle}
          />
        </label>
        <label className="block text-sm font-medium">
          Paid by
          <select
            value={paidBy}
            onChange={(event) => setPaidBy(event.target.value)}
            className={inputStyle}
          >
            {members.map((member) => (
              <option key={member.id} value={member.id} className="dark:bg-zinc-900">
                {member.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-medium">
        How to split it
        <select
          value={splitType}
          onChange={(event) => changeSplitType(event.target.value as Split["type"])}
          className={inputStyle}
        >
          <option value="even" className="dark:bg-zinc-900">
            Evenly
          </option>
          <option value="exact" className="dark:bg-zinc-900">
            By amount
          </option>
          <option value="percent" className="dark:bg-zinc-900">
            By percent
          </option>
          <option value="shares" className="dark:bg-zinc-900">
            By shares
          </option>
        </select>
      </label>

      {splitType === "even" ? (
        <fieldset>
          <legend className="text-sm font-medium">Split evenly between</legend>
          <div className="mt-1 flex flex-wrap gap-x-5">
            {members.map((member) => (
              <label key={member.id} className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={among.includes(member.id)}
                  onChange={() => toggle(member.id)}
                  className="size-4 accent-teal-700"
                />
                {member.name}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <fieldset>
          <legend className="text-sm font-medium">{partsLabels[splitType]}</legend>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Leave it blank for anyone who isn&apos;t sharing this.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-4">
            {members.map((member) => (
              <label key={member.id} className="block text-sm font-medium">
                {member.name}
                <input
                  value={typedParts[member.id] ?? ""}
                  onChange={(event) =>
                    setTypedParts({ ...typedParts, [member.id]: event.target.value })
                  }
                  inputMode={splitType === "exact" ? "decimal" : "numeric"}
                  className={inputStyle}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {error !== "" && (
        <p role="alert" className="text-sm wrap-anywhere text-rose-700 dark:text-rose-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="min-h-11 w-full rounded-md bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 sm:w-auto"
      >
        Add expense
      </button>
    </form>
  );
}
