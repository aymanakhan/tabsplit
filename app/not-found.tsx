import Link from "next/link";

/** Shown for any address that doesn't exist, including a group id we don't know. */
export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        There&apos;s nothing at this address. Check the link, or go back to your groups.
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-11 items-center font-medium text-teal-700 underline dark:text-teal-400"
      >
        See your groups
      </Link>
    </>
  );
}
