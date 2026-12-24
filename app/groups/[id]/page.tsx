import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GroupView } from "@/components/GroupView";
import { findSampleGroup, sampleGroups } from "@/lib/sample";

// One file for every group's page: for /groups/lake-weekend, params holds { id: "lake-weekend" }.
type Props = PageProps<"/groups/[id]">;

/** Lists the ids we already know, so Next.js can build those pages ahead of time. */
export function generateStaticParams() {
  return sampleGroups.map((group) => ({ id: group.id }));
}

/** The text in the browser tab. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: findSampleGroup(id)?.name ?? "Page not found" };
}

export default async function GroupPage({ params }: Props) {
  const { id } = await params;
  const group = findSampleGroup(id);
  if (group === undefined) {
    notFound(); // stops here and shows app/not-found.tsx
  }
  return <GroupView initialGroup={group} />;
}
