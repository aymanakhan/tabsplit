"use client";

import { useState } from "react";
import { addExpense, settleGroup, type Group } from "@/lib/group";
import { formatCents } from "@/lib/money";
import { AddExpenseForm } from "./AddExpenseForm";
import { BalanceList } from "./BalanceList";
import { ExpenseList } from "./ExpenseList";

/**
 * One group's page: its expenses, balances and the form for adding more. The group is kept in
 * state, and everything else is worked out from it, so adding an expense updates it all.
 */
export function GroupView({ initialGroup }: { initialGroup: Group }) {
  const [group, setGroup] = useState(initialGroup);
  const { balances } = settleGroup(group);
  const total = group.expenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  return (
    <>
      <header className="mb-8">
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">tabsplit</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{group.name}</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {group.members.length} people · {group.expenses.length} expenses · {formatCents(total)}{" "}
          total
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          A sample group with made-up names and amounts. Expenses you add aren&apos;t saved yet, so
          they disappear when you refresh.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="expenses-heading">
          <h2 id="expenses-heading" className="mb-3 text-lg font-semibold">
            Expenses
          </h2>
          <ExpenseList group={group} />
        </section>
        <div className="space-y-8">
          <section aria-labelledby="balances-heading">
            <h2 id="balances-heading" className="mb-3 text-lg font-semibold">
              Balances
            </h2>
            <BalanceList group={group} balances={balances} />
          </section>
          <section aria-labelledby="add-heading">
            <h2 id="add-heading" className="mb-3 text-lg font-semibold">
              Add an expense
            </h2>
            <AddExpenseForm
              members={group.members}
              onAdd={(expense) => setGroup(addExpense(group, expense))}
            />
          </section>
        </div>
      </div>
    </>
  );
}
