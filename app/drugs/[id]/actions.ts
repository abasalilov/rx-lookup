"use server";

import { z } from "zod";
import { getDrugById } from "@/data/drugs";
import {
  priorAuthSchema,
  type PriorAuthFieldErrors,
  type PriorAuthUrgency,
  type PriorAuthValues,
} from "@/lib/priorAuthSchema";

export type PriorAuthState =
  | { status: "idle" }
  | {
      status: "error";
      message?: string;
      fieldErrors: PriorAuthFieldErrors;
      values: PriorAuthValues;
    }
  | { status: "success"; requestId: string; urgency: PriorAuthUrgency };

function fakeRequestId(): string {
  return `PA-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export async function submitPriorAuth(
  drugId: string,
  _prevState: PriorAuthState,
  formData: FormData,
): Promise<PriorAuthState> {
  const values: PriorAuthValues = {
    memberId: String(formData.get("memberId") ?? ""),
    prescriberName: String(formData.get("prescriberName") ?? ""),
    reason: String(formData.get("reason") ?? ""),
    urgency: String(formData.get("urgency") ?? ""),
  };

  // Server actions are public endpoints, so don't trust the bound drugId.
  const drug = getDrugById(drugId);
  if (!drug) {
    return {
      status: "error",
      message: "This drug could not be found.",
      fieldErrors: {},
      values,
    };
  }

  const result = priorAuthSchema.safeParse(values);
  if (!result.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(result.error).fieldErrors,
      values,
    };
  }

  // Simulate a slow backend call.
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return {
    status: "success",
    requestId: fakeRequestId(),
    urgency: result.data.urgency,
  };
}
