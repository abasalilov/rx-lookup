import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { URGENCY_ERROR } from "@/lib/priorAuthSchema";
import { submitPriorAuth, type PriorAuthState } from "./actions";

const idle: PriorAuthState = { status: "idle" };

const validFields = {
  memberId: "ABC123456789",
  prescriberName: "Dr. Jane Smith",
  reason: "Patient failed two preferred alternatives.",
};

function formDataWith(urgency?: string) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(validFields)) fd.set(key, value);
  if (urgency !== undefined) fd.set("urgency", urgency);
  return fd;
}

// The action waits 1s to simulate a backend; skip past it.
async function submit(drugId: string, formData: FormData) {
  const pending = submitPriorAuth(drugId, idle, formData);
  await vi.runAllTimersAsync();
  return pending;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("submitPriorAuth urgency", () => {
  it.each(["Urgent", "Standard"] as const)(
    "succeeds with %s and returns it",
    async (urgency) => {
      const state = await submit("humira", formDataWith(urgency));
      expect(state).toEqual({
        status: "success",
        urgency,
        requestId: expect.stringMatching(/^PA-/),
      });
    },
  );

  it("trims surrounding whitespace", async () => {
    const state = await submit("humira", formDataWith("  Standard "));
    expect(state.status === "success" && state.urgency).toBe("Standard");
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["whitespace only", "   "],
    ["numbers only", "123"],
    ["wrong case", "urgent"],
    ["another word", "High"],
  ])(
    "returns the urgency error when %s, keeping the other values",
    async (_label, urgency) => {
      const state = await submit("humira", formDataWith(urgency));
      expect(state.status).toBe("error");
      if (state.status !== "error") return;
      expect(state.fieldErrors).toEqual({ urgency: [URGENCY_ERROR] });
      expect(state.values).toMatchObject(validFields);
    },
  );

  it("still rejects an unknown drug before validating", async () => {
    const state = await submit("not-a-drug", formDataWith("Urgent"));
    expect(state).toMatchObject({
      status: "error",
      message: "This drug could not be found.",
      fieldErrors: {},
    });
  });
});
