import { findMember, type Group } from "@/lib/group";
import { formatCents } from "@/lib/money";
import type { Payment } from "@/lib/settle";

interface SettleUpListProps {
  group: Group;
  /** The payments that settle everyone up, with member ids (from settleGroup). */
  payments: Payment[];
}

/** Who should pay whom, and how much, to bring every balance to zero. */
export function SettleUpList({ group, payments }: SettleUpListProps) {
  const nameOf = (memberId: string) => findMember(group, memberId).name;

  if (payments.length === 0) {
    return <p className="text-zinc-500">Everyone is settled up.</p>;
  }

  return (
    <ul className="divide-y divide-teal-200 rounded-lg border border-teal-200 bg-teal-50 dark:divide-teal-900 dark:border-teal-900 dark:bg-teal-950">
      {payments.map((payment) => (
        // Two people never need more than one payment between them, so the pair is a unique key.
        <li
          key={`${payment.from} ${payment.to}`}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <span className="min-w-0 break-words">
            {nameOf(payment.from)} pays {nameOf(payment.to)}
          </span>
          <span className="shrink-0 font-semibold tabular-nums">
            {formatCents(payment.amountCents)}
          </span>
        </li>
      ))}
    </ul>
  );
}
