// Makes the build fail if a Client Component imports this file.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { z } from "zod";

const MODEL = "claude-sonnet-5-6";
const TIMEOUT_MS = 40_000;
const MAX_CLAUDE_CALLS = 5;
const MAX_TOKENS = 1000;

const SYSTEM_PROMPT = `You answer questions about whether drugs are covered by one formulary.
Only state coverage facts (formulary status, tier, prior authorization) that a lookup_formulary result gave you in this conversation, and name the drug ID you looked up. Drug IDs are lowercase drug names, such as "humira".
If a lookup is unavailable, say coverage couldn't be checked right now. That does not mean the drug is uncovered.
Do not give medical advice. If the question isn't about drug coverage, say you can only help with coverage.
Reply in one to three sentences of plain text, without Markdown.`;

// Copied from mcp-formulary/src/tool.ts so MCP isn't contacted until Claude
// asks for a lookup. Keep the two in step.
const LOOKUP_TOOL: Anthropic.Tool = {
  name: "lookup_formulary",
  description:
    "Takes a drug ID (e.g. \"humira\") and returns an object with the drug ID, the drug's formulary tier (1-4) " +
    "and whether it requires prior authorization. Use it when someone asks whether a specific drug is covered, " +
    "is in the formulary, or requires a prior authorization. status is \"found\", \"not-in-formulary\" " +
    "or \"unavailable\" (the formulary service is down).",
  input_schema: {
    type: "object",
    properties: {
      drugId: {
        type: "string",
        minLength: 1,
        description: "The drug ID, e.g. \"humira\"",
      },
    },
    required: ["drugId"],
  },
};

const lookupInputSchema = z.object({ drugId: z.string().trim().min(1) });

const lookupResultSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("found"),
    drugId: z.string(),
    onFormulary: z.literal(true),
    tier: z.literal([1, 2, 3, 4]),
    requiresPriorAuth: z.boolean(),
  }),
  z.object({
    status: z.literal("not-in-formulary"),
    drugId: z.string(),
    onFormulary: z.literal(false),
  }),
  z.object({
    status: z.literal("unavailable"),
    drugId: z.string(),
    message: z.string(),
  }),
]);

// The MCP tool returns a sentence, then the same result as JSON.
const mcpResultSchema = z.object({
  content: z.tuple([
    z.object({ type: z.literal("text"), text: z.string() }),
    z.object({ type: z.literal("text"), text: z.string() }),
  ]),
});

export type CoverageReply =
  | { status: "answered"; answer: string }
  | { status: "error"; message: string };

export type CoverageServices = {
  createMessage: (
    params: Anthropic.MessageCreateParamsNonStreaming,
    signal: AbortSignal,
  ) => Promise<Pick<Anthropic.Message, "content" | "stop_reason">>;
  /** Calls lookup_formulary over MCP and returns its unvalidated result. */
  callLookupTool: (drugId: string, signal: AbortSignal) => Promise<unknown>;
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

function createServices(): CoverageServices {
  // Retries are off because they would add hidden calls beyond MAX_CLAUDE_CALLS.
  const claude = new Anthropic({
    apiKey: requireEnv("ANTHROPIC_API_KEY"),
    maxRetries: 0,
  });
  const mcpUrl = new URL(requireEnv("MCP_SERVER_URL"));
  const mcpToken = requireEnv("MCP_AUTH_TOKEN");

  return {
    createMessage: (params, signal) =>
      claude.messages.create(params, { signal }),

    callLookupTool: async (drugId, signal) => {
      const client = new Client({ name: "rx-lookup", version: "0.1.0" });
      const transport = new StreamableHTTPClientTransport(mcpUrl, {
        requestInit: { headers: { Authorization: `Bearer ${mcpToken}` } },
      });
      // Also stops the parts of connecting that don't accept a signal.
      const close = () => void client.close().catch(() => {});
      signal.addEventListener("abort", close, { once: true });
      try {
        await client.connect(transport, { signal });
        return await client.callTool(
          { name: LOOKUP_TOOL.name, arguments: { drugId } },
          undefined,
          { signal },
        );
      } finally {
        signal.removeEventListener("abort", close);
        close();
      }
    },
  };
}

/** Runs one requested lookup. Failures go back to Claude as "unavailable". */
async function runLookup(
  drugId: string,
  callLookupTool: CoverageServices["callLookupTool"],
  signal: AbortSignal,
): Promise<{ content: string; is_error: boolean }> {
  try {
    const { content } = mcpResultSchema.parse(
      await callLookupTool(drugId, signal),
    );
    const [sentence, json] = content;
    const result = lookupResultSchema.parse(JSON.parse(json.text));
    return {
      content: `${sentence.text}\n${JSON.stringify(result)}`,
      is_error: result.status === "unavailable",
    };
  } catch (error) {
    // Out of time: end the whole request instead of asking Claude again.
    signal.throwIfAborted();
    console.error("MCP lookup failed:", error);
    return {
      content: `Could not check ${drugId}: the formulary lookup is unavailable. This does not mean the drug is uncovered.`,
      is_error: true,
    };
  }
}

/**
 * Answers a coverage question with Claude, which can look drugs up through the
 * MCP server. Failures are returned as "error" rather than thrown.
 */
export async function answerCoverageQuestion(
  question: string,
  services?: CoverageServices,
): Promise<CoverageReply> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const drugIds = new Set<string>();

  try {
    const { createMessage, callLookupTool } = services ?? createServices();
    const messages: Anthropic.MessageParam[] = [
      { role: "user", content: question },
    ];

    for (let call = 1; call <= MAX_CLAUDE_CALLS; call++) {
      const response = await createMessage(
        {
          model: MODEL,
          max_tokens: MAX_TOKENS,
          // Thinking can't be turned off and counts toward max_tokens.
          output_config: { effort: "low" },
          system: SYSTEM_PROMPT,
          tools: [LOOKUP_TOOL],
          // A copy, so a later push can't change a request already made.
          messages: [...messages],
        },
        signal,
      );

      if (response.stop_reason === "end_turn") {
        const answer = response.content
          .flatMap((block) => (block.type === "text" ? [block.text] : []))
          .join("")
          .trim();
        if (!answer) throw new Error("Claude returned no text");
        return { status: "answered", answer };
      }
      if (response.stop_reason !== "tool_use") {
        throw new Error(`Claude stopped early: ${response.stop_reason}`);
      }

      const requests = response.content
        .filter((block) => block.type === "tool_use")
        .map((block) => {
          const input = lookupInputSchema.safeParse(block.input);
          const drugId =
            block.name === LOOKUP_TOOL.name && input.success
              ? input.data.drugId
              : undefined;
          if (drugId) drugIds.add(drugId);
          return { id: block.id, drugId };
        });

      // No Claude call is left to read the results, so skip the lookups.
      if (call === MAX_CLAUDE_CALLS) break;

      const results = await Promise.all(
        requests.map(
          async ({ id, drugId }): Promise<Anthropic.ToolResultBlockParam> => ({
            type: "tool_result",
            tool_use_id: id,
            ...(drugId
              ? await runLookup(drugId, callLookupTool, signal)
              : { content: "Invalid tool call.", is_error: true }),
          }),
        ),
      );
      messages.push(
        { role: "assistant", content: response.content },
        { role: "user", content: results },
      );
    }

    throw new Error(`No answer after ${MAX_CLAUDE_CALLS} Claude calls`);
  } catch (error) {
    console.error("Coverage question failed:", error);
    const about = drugIds.size > 0 ? ` about ${[...drugIds].join(", ")}` : "";
    return {
      status: "error",
      message: `Sorry, we couldn't answer your question${about} right now. Please try again later.`,
    };
  }
}
