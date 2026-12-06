export default function DrugLoading() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <span className="sr-only">Loading drug…</span>
      <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-4 h-8 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-2 h-5 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-4 h-6 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="mt-8 space-y-px overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex justify-between px-4 py-3">
            <div className="h-5 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
