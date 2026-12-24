import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createFormularyServer } from "./tool.js";

const app = express();

const jsonParser = express.json();

const hasAuthToken =
  typeof process.env.MCP_AUTH_TOKEN !== "undefined" &&
  process.env.MCP_AUTH_TOKEN !== "";

if (!hasAuthToken) {
  throw new Error("Has no MCP_AUTH_TOKEN");
}

app.use(jsonParser);

const requireAuth = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  if (req.headers.authorization === `Bearer ${process.env.MCP_AUTH_TOKEN}`) {
    next();
  } else {
    return res.status(401).send({ error: "unauthorized" });
  }
};

app.get("/healthz", (req, res) => {
  return res.status(200).send({ ok: true });
});

// Stateless: a fresh server and transport for every request, so any instance can serve it.
app.post("/mcp", requireAuth, async (req, res) => {
  const server = createFormularyServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on("close", () => {
    void transport.close();
    void server.close();
  });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.status(500).send({
        jsonrpc: "2.0",
        error: { code: -32603, message: "Internal server error" },
        id: null,
      });
    }
  }
});

const port = typeof process.env.PORT !== "string" ? 3001 : process.env.PORT;

app.listen(port, (error) => {
  if (error) {
    console.error(error);
  } else {
    console.log(`listening on port: ${port}`);
  }
});
