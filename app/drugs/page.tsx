import type { Metadata } from "next";
import Link from "next/link";
import { getDrugs } from "@/data/drugs";
import { TierBadge } from "./tier-badge";

export const metadata: Metadata = {
  title: "Drugs | Rx Lookup",
};

export default function DrugsPage() {
  const drugs = getDrugs();

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Drugs</h1>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        {drugs.length} medications on the formulary.
      </p>

      <ul className="mt-6 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {drugs.map((drug) => (
          <li key={drug.id}>
            <Link
              href={`/drugs/${drug.id}`}
              className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <div className="min-w-0">
                <p className="font-medium">{drug.name}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {drug.genericName}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {drug.requiresPriorAuth && (
                  <span className="rounded-full border border-amber-300 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-700 dark:text-amber-400">
                    Prior auth
                  </span>
                )}
                <TierBadge tier={drug.tier} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
