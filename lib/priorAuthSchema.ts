import { z } from "zod";

export const URGENCY_ERROR = "Invalid prior authorization urgency input";

export const priorAuthSchema = z.object({
  memberId: z
    .string()
    .trim()
    .min(1, "Member ID is required.")
    .regex(
      /^[A-Za-z]{3}\d{9}$/,
      "Member ID must be 3 letters followed by 9 digits (e.g. ABC123456789).",
    ),
  prescriberName: z
    .string()
    .trim()
    .min(1, "Prescriber name is required.")
    .min(2, "Prescriber name must be at least 2 characters.")
    .max(100, "Prescriber name must be 100 characters or fewer."),
  reason: z
    .string()
    .trim()
    .min(1, "Reason is required.")
    .min(10, "Reason must be at least 10 characters.")
    .max(500, "Reason must be 500 characters or fewer."),
  // One message for every bad value: missing, empty, digits, wrong case, etc.
  urgency: z
    .string({ error: URGENCY_ERROR })
    .trim()
    .pipe(z.enum(["Urgent", "Standard"], { error: URGENCY_ERROR })),
});

export type PriorAuthInput = z.infer<typeof priorAuthSchema>;
export type PriorAuthField = keyof PriorAuthInput;
export type PriorAuthUrgency = PriorAuthInput["urgency"];
// Raw strings as typed into the form, before validation.
export type PriorAuthValues = Record<PriorAuthField, string>;
export type PriorAuthFieldErrors = Partial<Record<PriorAuthField, string[]>>;
