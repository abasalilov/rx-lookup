"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { parseFilters } from "@/lib/drugFilters";

type FilterKey = "q" | "tier" | "pa" | "sort";

const TIER_OPTIONS = [
  { label: "All", value: null },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4", value: "4" },
] as const;

const PA_OPTIONS = [
  { label: "All", value: null },
  { label: "Required", value: "true" },
  { label: "Not required", value: "false" },
] as const;

// Name is the default sort, so it clears the param.
const SORT_OPTIONS = [
  { label: "Name", value: null },
  { label: "Tier", value: "tier" },
] as const;

function buttonClass(active: boolean): string {
  return `rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
    active
      ? "border-foreground bg-foreground text-background"
      : "border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
  }`;
}

export function DrugFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = parseFilters(Object.fromEntries(searchParams));

  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const setParam = useCallback(
    (key: FilterKey, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null) params.delete(key);
      else params.set(key, value);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // Debounce: only push the search term to the URL 300 ms after typing stops.
  const urlQuery = current.q ?? "";
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === urlQuery) return;
    const timer = setTimeout(() => setParam("q", trimmed || null), 300);
    return () => clearTimeout(timer);
  }, [query, urlQuery, setParam]);

  const activeTier = current.tier === undefined ? null : String(current.tier);
  const activePa = current.pa === undefined ? null : String(current.pa);
  const activeSort = current.sort === "tier" ? "tier" : null;

  return (
    <div className="mt-6 space-y-4">
      <div>
        <label htmlFor="drug-search" className="text-sm font-medium">
          Search by name
        </label>
        <input
          id="drug-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. atorvastatin or Eliquis"
          className="mt-1 w-full rounded-md border border-zinc-300 bg-background px-3 py-2 dark:border-zinc-700"
        />
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <div role="group" aria-label="Tier" className="flex items-center gap-2">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">Tier</span>
          {TIER_OPTIONS.map((option) => {
            const active = activeTier === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => setParam("tier", option.value)}
                className={buttonClass(active)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Prior authorization"
          className="flex items-center gap-2"
        >
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Prior auth
          </span>
          {PA_OPTIONS.map((option) => {
            const active = activePa === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => setParam("pa", option.value)}
                className={buttonClass(active)}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Sort by"
          className="flex items-center gap-2"
        >
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Sort by
          </span>
          {SORT_OPTIONS.map((option) => {
            const active = activeSort === option.value;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={active}
                onClick={() => setParam("sort", option.value)}
                className={buttonClass(active)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
