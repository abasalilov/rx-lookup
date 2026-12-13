import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getDrugs } from "@/data/drugs";
import {
  filterDrugs,
  parseFilters,
  sortDrugs,
  type SearchParamsInput,
} from "@/lib/drugFilters";
import { BackToTopButton } from "./back-to-top-button";
import { DrugFilters } from "./DrugFilters";
import { TierBadge } from "./tier-badge";

export const metadata: Metadata = {
  title: "Drugs | Rx Lookup",
};

type DrugsPageProps = {
  searchParams: Promise<SearchParamsInput>;
};

// The page itself doesn't await searchParams: with cacheComponents enabled,
// request data must be read inside a <Suspense> boundary.
export default function DrugsPage({ searchParams }: DrugsPageProps) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Drugs</h1>

      <Suspense fallback={<FiltersFallback />}>
        <DrugFilters />
      </Suspense>

      <Suspense fallback={<ResultsFallback />}>
        <DrugResults searchParams={searchParams} />
      </Suspense>

      <BackToTopButton />
    </>
  );
}

async function DrugResults({ searchParams }: DrugsPageProps) {
  const filters = parseFilters(await searchParams);
  const allDrugs = getDrugs();
  const drugs = sortDrugs(filterDrugs(allDrugs, filters), filters.sort);

  return (
    <>
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Showing {drugs.length} of {allDrugs.length} drugs
      </p>

      {drugs.length === 0 ? (
        <div className="mt-3 rounded-lg border border-zinc-200 px-4 py-10 text-center dark:border-zinc-800">
          <p className="font-medium">No drugs match</p>
          <Link
            href="/drugs"
            className="mt-2 inline-block text-sm text-zinc-600 underline hover:text-foreground dark:text-zinc-400"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {drugs.map((drug) => (
            <li key={drug.id}>
              <Link
                href={`/drugs/${drug.id}`}
                aria-describedby={`${drug.id}-description`}
                className="group relative flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <div className="min-w-0">
                  <p className="font-medium">{drug.name}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {drug.genericName}
                  </p>
                </div>
                {/* Between name and badges so row text still reads "Name … Tier N" (e2e relies on it). */}
                <span
                  id={`${drug.id}-description`}
                  role="tooltip"
                  className="pointer-events-none invisible absolute left-4 top-full z-10 mt-1 max-w-sm rounded-md bg-zinc-900 px-3 py-2 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 dark:bg-zinc-100 dark:text-zinc-900"
                >
                  {drug.description}
                </span>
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
      )}
    </>
  );
}

function FiltersFallback() {
  return (
    <div className="mt-6 space-y-4" aria-hidden="true">
      <div className="h-[66px] rounded-md bg-zinc-100 dark:bg-zinc-900" />
      <div className="h-8 w-2/3 rounded-md bg-zinc-100 dark:bg-zinc-900" />
    </div>
  );
}

function ResultsFallback() {
  return (
    <div className="mt-6 space-y-3" aria-hidden="true">
      <div className="h-5 w-40 rounded bg-zinc-100 dark:bg-zinc-900" />
      <div className="h-96 rounded-lg border border-zinc-200 dark:border-zinc-800" />
    </div>
  );
}
