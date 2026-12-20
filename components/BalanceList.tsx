import type { Group } from "@/lib/group";
import { formatCents } from "@/lib/money";

interface BalanceListProps {
  group: Group;
  /** Each member's balance in cents, keyed by member id (from settleGroup). */
  balances: Map<string, number>;
}

/** One row per member: how much the group owes them, or how much they owe the group. */
export function BalanceList({ group, balances }: BalanceListProps) {
  return (
    <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {group.members.map((member) => {
        const balance = balances.get(member.id) ?? 0;
        return (
          <li key={member.id} className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="font-medium">{member.name}</span>
            <span className={`text-right tabular-nums ${balanceColor(balance)}`}>
              {describeBalance(balance)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** "is owed $12.50", "owes $3.00" or "settled up". */
export function describeBalance(balance: number): string {
  if (balance > 0) return `is owed ${formatCents(balance)}`;
  if (balance < 0) return `owes ${formatCents(-balance)}`;
  return "settled up";
}

function balanceColor(balance: number): string {
  if (balance > 0) return "text-teal-700 dark:text-teal-400";
  if (balance < 0) return "text-rose-700 dark:text-rose-400";
  return "text-zinc-500";
}
