import type Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  answerCoverageQuestion,
  type CoverageServices,
} from "./coverageQuestionReplies";

type Reply = Awaited<ReturnType<CoverageServices["createMessage"]>>;

const createMessage = vi.fn<CoverageServices["createMessage"]>();
const callLookupTool = vi.fn<CoverageServices["callLookupTool"]>();
const fakes = { createMessage, callLookupTool };

const textReply = (text: string): Reply => ({
  stop_reason: "end_turn",
  content: [{ type: "text", text, citations: null }],
});

const toolReply: Reply = {
  stop_reason: "tool_use",
  content: [
    {
      type: "tool_use",
      id: "toolu_1",
      name: "lookup_formulary",
      input: { drugId: "humira" },
      caller: { type: "direct" },
    },
  ],
};

const mcpResult = (sentence: string, result: object) => ({
  content: [
    { type: "text", text: sentence },
    { type: "text", text: JSON.stringify(result) },
  ],
});

const found = mcpResult("humira is on the formulary.", {
  status: "found",
  drugId: "humira",
  onFormulary: true,
  tier: 4,
  requiresPriorAuth: true,
});

/** The tool result Next.js sent to Claude in its second call. */
function sentToolResult() {
  const message = createMessage.mock.calls[1][0].messages.at(-1);
  return (message?.content as Anthropic.ToolResultBlockParam[])[0];
}

beforeEach(() => {
  createMessage.mockReset();
  callLookupTool.mockReset();
  // Any real network call would fail the test.
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("no network")));
  vi.spyOn(console, "error").mockImplementation(() => {}); // expected failures
});

afterEach(() => {
  expect(fetch).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("answerCoverageQuestion", () => {
  it("returns a direct text answer without calling MCP", async () => {
    createMessage.mockResolvedValue(textReply("Which drug do you mean?"));

    expect(await answerCoverageQuestion("Is it covered?", fakes)).toEqual({
      status: "answered",
      answer: "Which drug do you mean?",
    });
    expect(createMessage).toHaveBeenCalledTimes(1);
    expect(callLookupTool).not.toHaveBeenCalled();
  });

  it("answers after one lookup with two Claude calls", async () => {
    const answer = "humira is tier 4 and requires prior authorization.";
    createMessage
      .mockResolvedValueOnce(toolReply)
      .mockResolvedValueOnce(textReply(answer));
    callLookupTool.mockResolvedValue(found);

    expect(await answerCoverageQuestion("Is humira covered?", fakes)).toEqual({
      status: "answered",
      answer,
    });
    expect(createMessage).toHaveBeenCalledTimes(2);
    expect(callLookupTool).toHaveBeenCalledTimes(1);
    expect(callLookupTool.mock.calls[0][0]).toBe("humira");
    expect(sentToolResult()).toMatchObject({
      type: "tool_result",
      tool_use_id: "toolu_1",
      is_error: false,
      content: expect.stringContaining('"tier":4,"requiresPriorAuth":true'),
    });
  });

  it("stops after 5 Claude calls and returns an error naming the drug", async () => {
    createMessage.mockResolvedValue(toolReply);
    callLookupTool.mockResolvedValue(found);

    expect(await answerCoverageQuestion("Is humira covered?", fakes)).toEqual({
      status: "error",
      message: expect.stringContaining("humira"),
    });
    expect(createMessage).toHaveBeenCalledTimes(5);
  });

  it("sends an unavailable result to Claude and returns its answer", async () => {
    const answer = "Coverage for humira couldn't be checked right now.";
    createMessage
      .mockResolvedValueOnce(toolReply)
      .mockResolvedValueOnce(textReply(answer));
    callLookupTool.mockResolvedValue(
      mcpResult("Could not check humira.", {
        status: "unavailable",
        drugId: "humira",
        message: "The formulary service is unavailable.",
      }),
    );

    expect(await answerCoverageQuestion("Is humira covered?", fakes)).toEqual({
      status: "answered",
      answer,
    });
    expect(sentToolResult()).toMatchObject({
      is_error: true,
      content: expect.stringContaining('"status":"unavailable"'),
    });
    expect(sentToolResult().content).not.toMatch(/tier|requiresPriorAuth/);
  });
});
