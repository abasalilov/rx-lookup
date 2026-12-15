import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Tier } from "@/data/drugs";
import { TierBadge } from "./tier-badge";

describe("TierBadge", () => {
  it.each<[Tier, string]>([
    [1, "bg-green-100"],
    [2, "bg-yellow-100"],
    [3, "bg-blue-100"],
    [4, "bg-red-100"],
  ])("tier %i with color uses %s", (tier, cls) => {
    render(<TierBadge tier={tier} color />);
    const badge = screen.getByText(`Tier ${tier}`);
    expect(badge.className).toContain(cls);
  });

  it.each<[Tier, string]>([
    [1, "bg-emerald-100"],
    [2, "bg-sky-100"],
    [3, "bg-violet-100"],
    [4, "bg-rose-100"],
  ])("tier %i without color keeps %s", (tier, cls) => {
    render(<TierBadge tier={tier} />);
    const badge = screen.getByText(`Tier ${tier}`);
    expect(badge.className).toContain(cls);
  });
});
