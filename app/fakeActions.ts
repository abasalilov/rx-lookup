"use server";
import z from "zod";
// Aliased: the zod schema below is also named `init`.
import type { init as FormState } from "./fakeTypes";

const init = z.object({
  email: z.string().trim().email("Invalid email"), // validate ONLY what the user sends
});

export const someServerAction = async (
  plan: string,
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> => {
  const result = init.safeParse({ email: formData.get("email") });
  await new Promise((r) => setTimeout(r, 1000));
  console.log("result", result);
  if (!result.success) {
    return {
      status: "error",
      email: String(formData.get("email") ?? ""),
      message: result.error.issues[0].message,
      plan: "",
    };
  } else {
    return {
      status: "success",
      email: result.data.email,
      message: "",
      plan: plan,
    };
  }
};
