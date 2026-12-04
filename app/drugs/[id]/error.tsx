"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";

export default function DrugError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="py-12 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        Something went wrong loading this drug.
      </h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        This is usually temporary. Please try again.
      </p>
      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-80"
        >
          Try again
        </button>
        <Link
          href="/drugs"
          className="text-sm text-zinc-600 transition-colors hover:text-foreground dark:text-zinc-400"
        >
          Back to all drugs
        </Link>
      </div>
    </div>
  );
}
