import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Not found</h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-400">
        We couldn&apos;t find that drug or page. It may have been removed or
        the link is wrong.
      </p>
      <Link
        href="/drugs"
        className="rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-80"
      >
        Back to all drugs
      </Link>
    </main>
  );
}
