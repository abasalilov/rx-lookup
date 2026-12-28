import { z } from "zod";

export const askQuestion = z.object({
  question: z.string().trim().max(500).min(1, "Question is invalid."),
});
