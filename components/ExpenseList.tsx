import { findMember, type Group } from "@/lib/group";
import { formatCents } from "@/lib/money";
import { describeSplit } from "@/lib/split";

/** Shows each expense: what it was for, who paid, how it was split, and how much it was. */
export function ExpenseList({ group }: { group: Group }) {
  const nameOf = (memberId: string) => findMember(group, memberId).name;

  if (group.expenses.length === 0) {
    return <p className="text-zinc-500">No expenses yet.</p>;
  }

  return (
    <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {group.expenses.map((expense, index) => (
        // Expenses don't have ids yet (they get them in Week 3), so the position is the key.
        // That's fine while the list never changes order.
        <li key={index} className="flex items-start justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="font-medium wrap-anywhere">{expense.description}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {nameOf(expense.paidBy)} paid · {describeSplit(expense.split, nameOf)}
            </p>
          </div>
          <p className="shrink-0 font-medium tabular-nums">{formatCents(expense.amountCents)}</p>
        </li>
      ))}
    </ul>
  );
}
