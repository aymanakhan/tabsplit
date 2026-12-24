import Link from "next/link";
import { totalSpent, type Group } from "@/lib/group";
import { formatCents } from "@/lib/money";

/** A link to each group's page, with who's in it and how much it has spent. */
export function GroupList({ groups }: { groups: Group[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {groups.map((group) => (
        <li key={group.id}>
          <Link
            href={`/groups/${group.id}`}
            className="block h-full rounded-lg border border-zinc-200 px-4 py-3 hover:border-teal-700 dark:border-zinc-800 dark:hover:border-teal-400"
          >
            <span className="block font-medium">{group.name}</span>
            <span className="block text-sm text-zinc-600 dark:text-zinc-400">
              {group.members.map((member) => member.name).join(", ")}
            </span>
            <span className="mt-2 block text-sm tabular-nums">
              {formatCents(totalSpent(group))} spent
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
