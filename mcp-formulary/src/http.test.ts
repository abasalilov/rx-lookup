import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// http.ts listens as soon as it loads, so test the built server in its own process.
const root = fileURLToPath(new URL("..", import.meta.url));
const token = "test-token";
let child: ChildProcess;
let baseUrl: string;

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.once("error", reject);
    srv.listen(0, () => {
      const { port } = srv.address() as { port: number };
      srv.close(() => resolve(port));
    });
  });
}

beforeAll(async () => {
  execFileSync(process.execPath, ["node_modules/typescript/bin/tsc"], {
    cwd: root,
    stdio: "inherit",
  });
  const port = await freePort();
  baseUrl = `http://localhost:${port}`;
  child = spawn(process.execPath, ["dist/http.js"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      MCP_AUTH_TOKEN: token,
      FORMULARY_API_URL: "http://formulary.test",
    },
  });
  await new Promise<void>((resolve, reject) => {
    child.stdout!.on("data", (chunk: Buffer) => {
      if (chunk.toString().includes("listening on port")) resolve();
    });
    child.once("exit", (code) =>
      reject(new Error(`http server exited early (${code})`)),
    );
  });
}, 30_000);

afterAll(() => {
  child?.kill();
});

describe("http server", () => {
  it("GET /health returns 200", async () => {
    const res = await fetch(`${baseUrl}/health`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("POST /mcp without a token returns 401", async () => {
    const res = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    expect(res.status).toBe(401);
  });

  it("lists lookup_formulary with a valid token", async () => {
    const client = new Client({ name: "http-test", version: "0.0.0" });
    const transport = new StreamableHTTPClientTransport(
      new URL(`${baseUrl}/mcp`),
      {
        requestInit: { headers: { Authorization: `Bearer ${token}` } },
      },
    );
    await client.connect(transport);
    try {
      const { tools } = await client.listTools();
      expect(tools.map((t) => t.name)).toContain("lookup_formulary");
    } finally {
      await client.close();
    }
  });
});
