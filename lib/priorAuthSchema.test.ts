import { describe, expect, it } from "vitest";
import {
  URGENCY_ERROR,
  priorAuthSchema,
  type PriorAuthField,
  type PriorAuthInput,
} from "./priorAuthSchema";

const valid: PriorAuthInput = {
  memberId: "ABC123456789",
  prescriberName: "Dr. Jane Smith",
  reason: "Patient failed two preferred alternatives.",
  urgency: "Urgent",
};

function errorsFor(input: Partial<Record<PriorAuthField, unknown>>) {
  const result = priorAuthSchema.safeParse({ ...valid, ...input });
  return result.success ? [] : result.error.issues.map((i) => i.path[0]);
}

describe("priorAuthSchema", () => {
  it("accepts valid input", () => {
    expect(priorAuthSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts lowercase member ID letters and trims whitespace", () => {
    const result = priorAuthSchema.safeParse({ ...valid, memberId: "  abc123456789 " });
    expect(result.success && result.data.memberId).toBe("abc123456789");
  });

  describe("memberId", () => {
    it.each([
      ["empty", ""],
      ["too few letters", "AB123456789"],
      ["too few digits", "ABC12345678"],
      ["too many digits", "ABC1234567890"],
      ["digits first", "123456789ABC"],
      ["contains a space", "ABC 12345678"],
    ])("rejects %s", (_label, memberId) => {
      expect(errorsFor({ memberId })).toContain("memberId");
    });
  });

  describe("prescriberName", () => {
    it.each([
      ["empty", ""],
      ["whitespace only", "   "],
      ["1 character", "A"],
      ["101 characters", "A".repeat(101)],
    ])("rejects %s", (_label, prescriberName) => {
      expect(errorsFor({ prescriberName })).toContain("prescriberName");
    });

    it("accepts 2 and 100 characters", () => {
      expect(errorsFor({ prescriberName: "Al" })).toEqual([]);
      expect(errorsFor({ prescriberName: "A".repeat(100) })).toEqual([]);
    });
  });

  describe("reason", () => {
    it.each([
      ["empty", ""],
      ["9 characters", "A".repeat(9)],
      ["501 characters", "A".repeat(501)],
    ])("rejects %s", (_label, reason) => {
      expect(errorsFor({ reason })).toContain("reason");
    });

    it("accepts 10 and 500 characters", () => {
      expect(errorsFor({ reason: "A".repeat(10) })).toEqual([]);
      expect(errorsFor({ reason: "A".repeat(500) })).toEqual([]);
    });
  });

  describe("urgency", () => {
    it.each([
      ["Urgent", "Urgent"],
      ["Standard", "Standard"],
      ["surrounding whitespace", " Standard "],
    ])("accepts %s", (_label, urgency) => {
      const result = priorAuthSchema.safeParse({ ...valid, urgency });
      expect(result.success && result.data.urgency).toBe(urgency.trim());
    });

    it.each([
      ["missing", undefined],
      ["empty", ""],
      ["whitespace only", "   "],
      ["numbers only", "123"],
      ["wrong case", "urgent"],
      ["another word", "High"],
      ["a number type", 1],
    ])("rejects %s with the urgency message", (_label, urgency) => {
      const result = priorAuthSchema.safeParse({ ...valid, urgency });
      expect(result.success).toBe(false);
      expect(result.error?.issues).toEqual([
        expect.objectContaining({ path: ["urgency"], message: URGENCY_ERROR }),
      ]);
    });
  });

  it("reports all four fields when everything is empty", () => {
    expect(
      new Set(errorsFor({ memberId: "", prescriberName: "", reason: "", urgency: "" })),
    ).toEqual(new Set(["memberId", "prescriberName", "reason", "urgency"]));
  });
});
