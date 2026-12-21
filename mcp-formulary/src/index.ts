#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { describeResult, lookupFormulary } from "./lookup.js";

const server = new McpServer({ name: "rx-formulary", version: "0.1.0" });

server.registerTool(
  "lookup_formulary",
  {
    title: "Look up formulary coverage",
    description:
      "Takes a drug ID (e.g. \"humira\") and returns an object with the drug ID, the drug's formulary tier (1-4) " +
      "and whether it requires prior authorization. Use it when someone asks whether a specific drug is covered, " +
      "is in the formulary, or requires a prior authorization. status is \"found\", \"not-in-formulary\" " +
      "or \"unavailable\" (the formulary service is down).",
    inputSchema: {
      drugId: z.string().trim().min(1).describe("The drug ID, e.g. \"humira\""),
    },
  },
  async ({ drugId }) => {
    const result = await lookupFormulary(drugId, {
      baseUrl: process.env.FORMULARY_API_URL,
    });
    return {
      content: [
        { type: "text", text: describeResult(result) },
        { type: "text", text: JSON.stringify(result) },
      ],
      isError: result.status === "unavailable",
    };
  },
);

await server.connect(new StdioServerTransport());
console.error("rx-formulary MCP server running on stdio");
