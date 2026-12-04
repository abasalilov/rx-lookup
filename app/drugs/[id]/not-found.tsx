import Link from "next/link";

export default function DrugNotFound() {
  return (
    <div className="py-12 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Drug not found</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        We couldn&apos;t find that medication. It may have been removed or the
        link is wrong.
      </p>
      <Link
        href="/drugs"
        className="mt-6 inline-block rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-80"
      >
        Back to all drugs
      </Link>
    </div>
  );
}
