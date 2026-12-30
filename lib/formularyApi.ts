// Makes the build fail if a Client Component imports this file.
import "server-only";
import { io } from "next/cache";
import { z } from "zod";

const TIMEOUT_MS = 15000;

const formularyEntrySchema = z.object({
  drugId: z.string(),
  tier: z.literal([1, 2, 3, 4]),
  requiresPriorAuth: z.boolean(),
});

export type FormularyEntry = z.infer<typeof formularyEntrySchema>;

export type FormularyResult =
  | { status: "found"; entry: FormularyEntry }
  | { status: "not-found" }
  | { status: "unavailable" };

/**
 * Looks up a drug in the Java formulary service. Failures are returned as
 * "unavailable" rather than thrown, so they can't take down the page.
 */
export async function getFormulary(drugId: string): Promise<FormularyResult> {
  // Prerendering stops here. Without this, Next.js would cancel the fetch
  // during a prerender and the catch below would report it as an outage.
  await io();

  try {
    const baseUrl = process.env.FORMULARY_API_URL;
    if (!baseUrl) {
      throw new Error("FORMULARY_API_URL is not set");
    }
    console.log("3 runner leaves 🌐");
    const response = await fetch(
      `${baseUrl}/formulary/${encodeURIComponent(drugId)}`,
      // The signal also covers reading the body below.
      { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) },
    );

    if (response.status === 404) {
      return { status: "not-found" };
    }
    if (!response.ok) {
      throw new Error(`Formulary service responded with ${response.status}`);
    }

    const entry = formularyEntrySchema.parse(await response.json());
    // await new Promise((resolve) => setTimeout(resolve, 10000));
    console.log("8 runner inspected: found");
    return { status: "found", entry };
  } catch (error) {
    console.error("Formulary lookup failed:", error);
    return { status: "unavailable" };
  }
}
