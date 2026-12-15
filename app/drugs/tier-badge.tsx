import type { Tier } from "@/data/drugs";

const tierStyles: Record<Tier, string> = {
  1: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  2: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
  3: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  4: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
};

const colorTierStyles: Record<Tier, string> = {
  1: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  2: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  3: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  4: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export function TierBadge({
  tier,
  color = false,
}: {
  tier: Tier;
  color?: boolean;
}) {
  const styles = color ? colorTierStyles : tierStyles;
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[tier]}`}
    >
      Tier {tier}
    </span>
  );
}
