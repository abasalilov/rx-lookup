import { describe, expect, it } from "vitest";
import { getDrugs } from "../data/drugs";
import { filterDrugs, parseFilters, sortDrugs } from "./drugFilters";

const ids = (filters: Parameters<typeof filterDrugs>[1]) =>
  filterDrugs(getDrugs(), filters).map((d) => d.id);

describe("parseFilters", () => {
  it("parses valid values", () => {
    expect(parseFilters({ q: "ator", tier: "3", pa: "true" })).toEqual({
      q: "ator",
      tier: 3,
      pa: true,
    });
    expect(parseFilters({ pa: "false" })).toEqual({ pa: false });
  });

  it("trims q", () => {
    expect(parseFilters({ q: "  ator  " })).toEqual({ q: "ator" });
  });

  it.each(["9", "0", "abc", "2.5", " 3", ""])("drops invalid tier %j", (tier) => {
    expect(parseFilters({ tier })).toEqual({});
  });

  it.each(["yes", "1", "TRUE", ""])("drops invalid pa %j", (pa) => {
    expect(parseFilters({ pa })).toEqual({});
  });

  it.each(["name", "tier"] as const)("parses sort %j", (sort) => {
    expect(parseFilters({ sort })).toEqual({ sort });
  });

  it.each(["banana", "TIER", ""])("drops invalid sort %j", (sort) => {
    expect(parseFilters({ sort })).toEqual({});
  });

  it("drops a blank q", () => {
    expect(parseFilters({ q: "   " })).toEqual({});
  });

  it("keeps valid values when others are invalid", () => {
    expect(parseFilters({ tier: "9", q: "ator" })).toEqual({ q: "ator" });
  });

  it("returns no filters when params are missing", () => {
    expect(parseFilters({})).toEqual({});
  });

  it("uses the first value of repeated params", () => {
    expect(parseFilters({ tier: ["2", "4"] })).toEqual({ tier: 2 });
  });

  it("ignores unknown params", () => {
    expect(parseFilters({ page: "2" })).toEqual({});
  });
});

describe("filterDrugs", () => {
  it("returns all drugs with no filters", () => {
    expect(ids({})).toHaveLength(20);
  });

  it("filters by q on name, case-insensitively", () => {
    expect(ids({ q: "ator" })).toEqual(["atorvastatin"]);
    expect(ids({ q: "ATOR" })).toEqual(["atorvastatin"]);
    expect(ids({ q: "eliq" })).toEqual(["eliquis"]);
  });

  it("filters by q on generic name", () => {
    expect(ids({ q: "apixaban" })).toEqual(["eliquis"]);
  });

  it("filters by tier", () => {
    expect(ids({ tier: 4 })).toEqual(["humira", "enbrel", "stelara", "dupixent"]);
  });

  it("filters by prior auth", () => {
    expect(ids({ pa: true })).toHaveLength(9);
    expect(ids({ pa: false })).toHaveLength(11);
  });

  it("combines filters with AND", () => {
    expect(ids({ tier: 3, pa: true })).toEqual(["ozempic", "mounjaro", "vyvanse"]);
    expect(ids({ q: "statin", tier: 3 })).toEqual(["crestor"]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(ids({ q: "zzz" })).toEqual([]);
    expect(ids({ q: "ator", tier: 4 })).toEqual([]);
  });

  it("does not mutate the input", () => {
    const drugs = getDrugs();
    const before = [...drugs];
    filterDrugs(drugs, { tier: 1 });
    expect(drugs).toEqual(before);
  });
});

describe("sortDrugs", () => {
  const [base] = getDrugs();
  const drugs = [
    { ...base, name: "Cozaar", tier: 2 as const },
    { ...base, name: "Zoloft", tier: 1 as const },
    { ...base, name: "Advair", tier: 4 as const },
    { ...base, name: "Benicar", tier: 2 as const },
  ];
  const names = (list: ReturnType<typeof sortDrugs>) =>
    list.map((d) => d.name);

  it("sorts by name A–Z by default", () => {
    const expected = ["Advair", "Benicar", "Cozaar", "Zoloft"];
    expect(names(sortDrugs(drugs))).toEqual(expected);
    expect(names(sortDrugs(drugs, "name"))).toEqual(expected);
  });

  it("sorts by tier 1→4, then by name within a tier", () => {
    expect(names(sortDrugs(drugs, "tier"))).toEqual([
      "Zoloft",
      "Benicar",
      "Cozaar",
      "Advair",
    ]);
  });

  it("returns a new array without mutating the input", () => {
    const before = [...drugs];
    expect(sortDrugs(drugs, "tier")).not.toBe(drugs);
    expect(drugs).toEqual(before);
  });
});
