#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createFormularyServer } from "./tool.js";

const server = createFormularyServer();

await server.connect(new StdioServerTransport());
console.error("rx-formulary MCP server running on stdio");
