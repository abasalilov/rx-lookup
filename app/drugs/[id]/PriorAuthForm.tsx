"use client";

import { useActionState } from "react";
import type { PriorAuthField, PriorAuthFieldErrors } from "@/lib/priorAuthSchema";
import type { PriorAuthState } from "./actions";
import { SubmitButton } from "./SubmitButton";

type PriorAuthFormProps = {
  action: (
    prevState: PriorAuthState,
    formData: FormData,
  ) => Promise<PriorAuthState>;
};

const initialState: PriorAuthState = { status: "idle" };

const inputClass =
  "mt-1 w-full rounded-md border border-zinc-300 bg-background px-3 py-2 aria-invalid:border-rose-500 dark:border-zinc-700";

const successBoxClass =
  "rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200";

function FieldError({
  name,
  errors,
}: {
  name: PriorAuthField;
  errors: PriorAuthFieldErrors;
}) {
  const message = errors[name]?.[0];
  if (!message) return null;
  return (
    <p
      id={`${name}-error`}
      className="mt-1 text-sm text-rose-600 dark:text-rose-400"
    >
      {message}
    </p>
  );
}

export function PriorAuthForm({ action }: PriorAuthFormProps) {
  const [state, formAction] = useActionState(action, initialState);

  if (state.status === "success") {
    return (
      // One live region so screen readers announce both boxes together.
      <div role="status" className="space-y-3">
        <div className={successBoxClass}>
          <p className="font-medium">Prior authorization request submitted.</p>
          <p className="mt-1 text-sm">
            Your request ID is{" "}
            <span className="font-mono font-semibold">{state.requestId}</span>.
          </p>
        </div>
        <div data-testid="urgency-success" className={successBoxClass}>
          <p className="font-medium">
            {`${state.urgency} request ${state.requestId} submitted`}
          </p>
        </div>
      </div>
    );
  }

  const values = state.status === "error" ? state.values : undefined;
  const errors: PriorAuthFieldErrors =
    state.status === "error" ? state.fieldErrors : {};

  // React resets the form after each submission; defaultValue is what it
  // resets to, so the previously entered values survive an error. An invalid
  // urgency is the exception: it resets to empty so the user retypes it.
  function fieldProps(name: PriorAuthField) {
    const hasError = Boolean(errors[name]?.length);
    const clearOnError = name === "urgency" && hasError;
    return {
      id: name,
      name,
      defaultValue: clearOnError ? "" : (values?.[name] ?? ""),
      "aria-invalid": hasError,
      "aria-describedby": hasError ? `${name}-error` : undefined,
      className: inputClass,
    };
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.status === "error" && state.message && (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="memberId" className="text-sm font-medium">
          Member ID
        </label>
        <input {...fieldProps("memberId")} placeholder="ABC123456789" />
        <FieldError name="memberId" errors={errors} />
      </div>

      <div>
        <label htmlFor="prescriberName" className="text-sm font-medium">
          Prescriber name
        </label>
        <input {...fieldProps("prescriberName")} />
        <FieldError name="prescriberName" errors={errors} />
      </div>

      <div>
        <label htmlFor="urgency" className="text-sm font-medium">
          Urgency
        </label>
        <input {...fieldProps("urgency")} placeholder="Urgent or Standard" />
        <FieldError name="urgency" errors={errors} />
      </div>

      <div>
        <label htmlFor="reason" className="text-sm font-medium">
          Reason for request
        </label>
        <textarea {...fieldProps("reason")} rows={4} />
        <FieldError name="reason" errors={errors} />
      </div>

      <SubmitButton />
    </form>
  );
}
