import { GroupList } from "@/components/GroupList";
import { sampleGroups } from "@/lib/sample";

// The home page, at "/". Nothing on it is interactive, so it's all Server Components.
export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Your groups</h1>
      <p className="mt-2 mb-8 text-zinc-600 dark:text-zinc-400">
        These are samples with made-up names and amounts. Open one to add expenses and settle up.
      </p>
      <GroupList groups={sampleGroups} />
    </>
  );
}
