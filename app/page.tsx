import { BalanceList } from "@/components/BalanceList";
import { ExpenseList } from "@/components/ExpenseList";
import { settleGroup } from "@/lib/group";
import { formatCents } from "@/lib/money";
import { sampleGroup } from "@/lib/sample";

// A Server Component: it runs when the page is built, not in the browser, so it can call the
// settle-up engine directly and send finished HTML. Nothing here is interactive yet.
export default function Home() {
  const group = sampleGroup;
  const { balances } = settleGroup(group);
  const total = group.expenses.reduce((sum, expense) => sum + expense.amountCents, 0);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <p className="text-sm font-semibold text-teal-700 dark:text-teal-400">tabsplit</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{group.name}</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          {group.members.length} people · {group.expenses.length} expenses · {formatCents(total)}{" "}
          total
        </p>
        <p className="mt-1 text-sm text-zinc-500">A sample group with made-up names and amounts.</p>
      </header>

      <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-labelledby="expenses-heading">
          <h2 id="expenses-heading" className="mb-3 text-lg font-semibold">
            Expenses
          </h2>
          <ExpenseList group={group} />
        </section>
        <section aria-labelledby="balances-heading">
          <h2 id="balances-heading" className="mb-3 text-lg font-semibold">
            Balances
          </h2>
          <BalanceList group={group} balances={balances} />
        </section>
      </div>
    </main>
  );
}
