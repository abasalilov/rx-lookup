import type { Tier } from "@/data/drugs";

const tierStyles: Record<Tier, string> = {
  1: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  2: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
  3: "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300",
  4: "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300",
};

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tierStyles[tier]}`}
    >
      Tier {tier}
    </span>
  );
}
