import type { Drug, Tier } from "../data/drugs";

export type DrugSort = "name" | "tier";

export type DrugFilters = {
  q?: string;
  tier?: Tier;
  pa?: boolean;
  sort?: DrugSort;
};

export type SearchParamsInput = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const TIERS: Record<string, Tier> = { "1": 1, "2": 2, "3": 3, "4": 4 };

/** Reads filters from URL search params, silently dropping invalid values. */
export function parseFilters(searchParams: SearchParamsInput): DrugFilters {
  const filters: DrugFilters = {};

  const q = first(searchParams.q)?.trim();
  if (q) filters.q = q;

  const tier = first(searchParams.tier);
  if (tier !== undefined && Object.hasOwn(TIERS, tier)) {
    filters.tier = TIERS[tier];
  }

  const pa = first(searchParams.pa);
  if (pa === "true") filters.pa = true;
  else if (pa === "false") filters.pa = false;

  const sort = first(searchParams.sort);
  if (sort === "name" || sort === "tier") filters.sort = sort;

  return filters;
}

/** Applies all filters with AND; a missing filter doesn't restrict results. */
export function filterDrugs(drugs: Drug[], filters: DrugFilters): Drug[] {
  const q = filters.q?.toLowerCase();

  return drugs.filter((drug) => {
    if (
      q &&
      !drug.name.toLowerCase().includes(q) &&
      !drug.genericName.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (filters.tier !== undefined && drug.tier !== filters.tier) return false;
    if (filters.pa !== undefined && drug.requiresPriorAuth !== filters.pa) {
      return false;
    }
    return true;
  });
}

/** Returns a new array sorted by name (A–Z), or by tier (1→4) then name. */
export function sortDrugs(drugs: Drug[], sort: DrugSort = "name"): Drug[] {
  return [...drugs].sort((a, b) => {
    const byTier = sort === "tier" ? a.tier - b.tier : 0;
    return byTier || a.name.localeCompare(b.name, "en");
  });
}
