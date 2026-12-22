import { GroupView } from "@/components/GroupView";
import { sampleGroup } from "@/lib/sample";

// A Server Component: it picks the group to show and hands it to GroupView, which runs in the
// browser too because people can add expenses there.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <GroupView initialGroup={sampleGroup} />
    </main>
  );
}
