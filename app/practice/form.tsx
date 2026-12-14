"use client";

import { useActionState } from "react";
import { init } from "../fakeTypes";
import { ChildBtn } from "./childBtn";

const initialState: init = { status: "", email: "", message: "", plan: "" };

type TestFormProps = {
  action: (state: init, formData: FormData) => Promise<init>;
};

export default function TestForm({ action }: TestFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  console.log("state", state);
  const submittedMessage =
    state.status === "success"
      ? `Signed up for ${state.plan}`
      : `${state.message}`;
  const message = state.status === "" ? "" : submittedMessage;
  return (
    <form
      action={formAction}
      style={{ height: 200, border: "2px solid white" }}
    >
      <input defaultValue={state.email} name="email" />
      <ChildBtn />
      <p>{message}</p>
    </form>
  );
}
