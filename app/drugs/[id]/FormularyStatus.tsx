import { getFormulary } from "@/lib/formularyApi";
import { TierBadge } from "../tier-badge";
import RetryButton from "./RetryButton";

export async function FormularyStatus({ drugId }: { drugId: string }) {
  console.log("🍽️ 2 waiter: asks runner");
  const result = await getFormulary(drugId);

  switch (result.status) {
    case "found":
      return (
        <span className="flex items-center gap-2">
          <TierBadge tier={result.entry.tier} />
          <span className="font-medium">
            {result.entry.requiresPriorAuth
              ? "Prior auth required"
              : "No prior auth"}
          </span>
        </span>
      );
    case "not-found":
      return "No formulary data";
    case "unavailable":
      return (
        <span>
          {"Formulary unavailable"}
          <RetryButton />
        </span>
      );
  }
}
