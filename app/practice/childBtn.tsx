"use client";

import { useFormStatus } from "react-dom";

export function ChildBtn() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? "Pending" : "Submit"}
    </button>
  );
}
