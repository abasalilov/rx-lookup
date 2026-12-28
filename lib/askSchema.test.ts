import { describe, expect, it } from "vitest";
import { askQuestion } from "./askSchema";

describe("askQuestion", () => {
  it("fails when question string is empty", () => {
    expect(askQuestion.safeParse({ question: "" }).success).toEqual(false);
  });
  it("fails when question string is too long", () => {
    expect(
      askQuestion.safeParse({ question: "a".repeat(501) }).success,
    ).toEqual(false);
  });
  it("passes and is trimmed", () => {
    expect(
      askQuestion.safeParse({ question: "Is humira covered?   " }),
    ).toEqual({
      success: true,
      data: {
        question: "Is humira covered?",
      },
    });
  });
});
