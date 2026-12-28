"use client";

import { useActionState } from "react";
import { SubmitButton } from "../drugs/[id]/SubmitButton";
import { AskState, askCoverage } from "./actions";

const initialState: AskState = { status: "idle" };

export function AskForm() {
  const [state, formAction] = useActionState(askCoverage, initialState);
  console.log("state", state);
  const hasError = state.status === "error";

  return (
    <>
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="question" className="text-sm font-medium">
            Your question
          </label>
          <textarea
            id="question"
            name="question"
            rows={4}
            maxLength={500}
            aria-invalid={hasError}
            aria-describedby={hasError ? "question-error" : undefined}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-background px-3 py-2 aria-invalid:border-rose-500 dark:border-zinc-700"
          />
          {state.status === "error" && (
            <p
              id="question-error"
              role="alert"
              className="mt-1 text-sm text-rose-600 dark:text-rose-400"
            >
              {state.message}
            </p>
          )}
        </div>

        <SubmitButton />
      </form>

      {state.status === "answered" && (
        <p role="status" className="mt-8 text-lg">
          {state.answer}
        </p>
      )}
    </>
  );
}
