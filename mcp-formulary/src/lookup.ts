import { z } from "zod";

export const TIMEOUT_MS = 20000;

// Same shape as lib/formularyApi.ts and the Java FormularyEntry record.
const formularyEntrySchema = z.object({
  drugId: z.string(),
  tier: z.literal([1, 2, 3, 4]),
  requiresPriorAuth: z.boolean(),
});

export type LookupResult =
  | {
      status: "found";
      drugId: string;
      onFormulary: true;
      tier: 1 | 2 | 3 | 4;
      requiresPriorAuth: boolean;
    }
  | { status: "not-in-formulary"; drugId: string; onFormulary: false }
  | { status: "unavailable"; drugId: string; message: string };

export interface LookupOptions {
  baseUrl: string | undefined;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

/**
 * Looks up a drug in the Java formulary service (GET /formulary/{drugId}).
 * Never throws: an outage, timeout or bad response becomes "unavailable".
 */
export async function lookupFormulary(
  rawDrugId: string,
  { baseUrl, fetch: fetchFn = fetch, timeoutMs = TIMEOUT_MS }: LookupOptions,
): Promise<LookupResult> {
  const drugId = rawDrugId.trim().toLowerCase();

  try {
    if (!baseUrl) {
      throw new Error("FORMULARY_API_URL is not set");
    }
    const response = await fetchFn(
      `${baseUrl}/formulary/${encodeURIComponent(drugId)}`,
      // The signal also covers reading the body below.
      { signal: AbortSignal.timeout(timeoutMs) },
    );

    if (response.status === 404) {
      return { status: "not-in-formulary", drugId, onFormulary: false };
    }
    if (!response.ok) {
      throw new Error(`Formulary service responded with ${response.status}`);
    }

    const entry = formularyEntrySchema.parse(await response.json());
    return {
      status: "found",
      drugId: entry.drugId,
      onFormulary: true,
      tier: entry.tier,
      requiresPriorAuth: entry.requiresPriorAuth,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // stdout carries the MCP protocol, so log to stderr only.
    console.error("Formulary lookup failed:", message);
    return {
      status: "unavailable",
      drugId,
      message: `The formulary service is unavailable (${message}).`,
    };
  }
}

/** One plain sentence for the model, alongside the JSON. */
export function describeResult(result: LookupResult): string {
  switch (result.status) {
    case "found":
      return `${result.drugId} is on the formulary: tier ${result.tier}, ${
        result.requiresPriorAuth ? "requires" : "does not require"
      } prior authorization.`;
    case "not-in-formulary":
      return `${result.drugId} is not in the formulary.`;
    case "unavailable":
      return `Could not check ${result.drugId}: the formulary service is down or did not respond. This does not mean the drug is uncovered.`;
  }
}
