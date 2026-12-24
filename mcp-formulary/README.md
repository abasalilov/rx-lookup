# mcp-formulary

A small MCP server (stdio) that exposes one tool, `lookup_formulary`. It calls the Java
formulary service (`GET /formulary/{drugId}`) and returns:

```json
{ "status": "found", "drugId": "humira", "onFormulary": true, "tier": 4, "requiresPriorAuth": true }
{ "status": "not-in-formulary", "drugId": "notarealdrug", "onFormulary": false }
{ "status": "unavailable", "drugId": "humira", "message": "..." }
```

- Drug IDs are trimmed and lowercased before the call.
- A 404 from Java becomes `not-in-formulary`.
- If Java is down, times out (1000 ms), returns another error, or returns a body that fails zod validation, the result is `unavailable` and the server doesn't crash.

## Setup

```sh
cd mcp-formulary
npm install
npm run build
npm test
```

## Register with Claude Code (each person runs this once)

From the repo root, with Java running (`npm run java:dev`):

```sh
claude mcp add rx-formulary -e FORMULARY_API_URL=http://localhost:8080 -- node "$(pwd)/mcp-formulary/dist/index.js"
```

This uses local scope, so it's private to you and to this project. Check it with `claude mcp list`, or
with `/mcp` inside Claude Code. Then ask: "is humira covered?"

## Run over HTTP

`dist/http.js` serves the same `lookup_formulary` tool over MCP Streamable HTTP at `POST /mcp`
(stateless, so it can run on Cloud Run). Every `/mcp` request needs `Authorization: Bearer $MCP_AUTH_TOKEN`.
`GET /healthz` is open.

```sh
MCP_AUTH_TOKEN=<your-token> FORMULARY_API_URL=http://localhost:8080 PORT=3001 node mcp-formulary/dist/http.js
```

Register it with Claude Code:

```sh
claude mcp add --transport http rx-formulary-http http://localhost:3001/mcp --header "Authorization: Bearer $MCP_AUTH_TOKEN"
```

`FORMULARY_API_URL` is read by the server process. It has no `NEXT_PUBLIC_` prefix because it never
reaches a browser.
