import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Rx Lookup</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Search medications to quickly find dosage, usage, and drug information.
      </p>
      <Link
        href="/drugs"
        className="rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-80"
      >
        Browse drugs
      </Link>
    </main>
  );
}
