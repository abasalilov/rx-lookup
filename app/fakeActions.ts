"use server";
import z from "zod";

const init = z.object({
  email: z.string().trim().email("Invalid email"), // validate ONLY what the user sends
});

export const someServerAction = async (plan, _prevState, formData) => {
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
