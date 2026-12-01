import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { isAbsolute, join } from "node:path";
import { createInterface } from "node:readline";

const { version } = createRequire(import.meta.url)("../../package.json");
const protocolVersions = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const uuidPattern = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$";
const runIdPattern = new RegExp(uuidPattern);
const tool = {
  name: "get_saved_run",
  description: "Read the latest event for a Lyra run in this project. Successful events can contain generated text.",
  inputSchema: {
    type: "object",
    properties: { runId: { type: "string", pattern: uuidPattern } },
    required: ["runId"],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

function toolResult(text, isError = false) {
  return { content: [{ type: "text", text }], ...(isError && { isError: true }) };
}

export async function serveSavedRuns(argv, { input = process.stdin, output = process.stdout } = {}) {
  if (argv.length === 1 && argv[0] === "--help") {
    output.write("Usage: agent-lyra mcp serve --dir <absolute-project-directory>\n");
    return;
  }
  const [flag, directory] = argv;
  if (argv.length !== 2 || flag !== "--dir" || !isAbsolute(directory)) {
    throw new Error("Pass --dir with the absolute path of your Lyra project.");
  }
  const { DatabaseSync } = await import("node:sqlite").catch(() => {
    throw new Error("Local MCP requires Node.js 22.13 or newer.");
  });
  const database = join(directory, ".lyra", "state", "runs.sqlite");
  const send = (message) => output.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n");
  const error = (id, code, message) => send({ id, error: { code, message } });
  let initialized = false;
  let ready = false;

  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    let request;
    try {
      request = JSON.parse(line);
    } catch {
      error(null, -32700, "Parse error.");
      continue;
    }
    const { id, method, params } = request ?? {};
    if (request?.jsonrpc !== "2.0" || typeof method !== "string") {
      error(null, -32600, "Invalid request.");
      continue;
    }
    if (id === undefined) {
      if (initialized && method === "notifications/initialized") ready = true;
      continue;
    }
    if (typeof id !== "string" && !Number.isInteger(id)) {
      error(null, -32600, "Invalid request ID.");
      continue;
    }
    if (method === "initialize" && !initialized) {
      const requested = params?.protocolVersion;
      if (typeof requested !== "string") {
        error(id, -32602, "Provide a protocol version.");
        continue;
      }
      initialized = true;
      send({ id, result: {
        protocolVersion: protocolVersions.includes(requested) ? requested : protocolVersions[0],
        capabilities: { tools: {} },
        serverInfo: { name: "agent-lyra-local", version },
      } });
    } else if (method === "ping") {
      send({ id, result: {} });
    } else if (!ready) {
      error(id, -32000, "Initialize the MCP session first.");
    } else if (method === "tools/list") {
      send({ id, result: { tools: [tool] } });
    } else if (method === "tools/call") {
      const args = params?.arguments;
      if (params?.name !== tool.name || typeof args?.runId !== "string" ||
          !runIdPattern.test(args.runId) || Object.keys(args).length !== 1) {
        error(id, -32602, "Call get_saved_run with a valid runId.");
        continue;
      }
      let result;
      try {
        let row;
        if (existsSync(database)) {
          const db = new DatabaseSync(database, { readOnly: true });
          try {
            row = db.prepare("SELECT body FROM events WHERE run_id = ? ORDER BY seq DESC LIMIT 1")
              .get(args.runId.toLowerCase());
          } finally {
            db.close();
          }
        }
        result = row ? toolResult(row.body) : toolResult("Run not found.", true);
      } catch {
        result = toolResult("Could not read the local run database.", true);
      }
      send({ id, result });
    } else {
      error(id, -32601, "Method not found.");
    }
  }
}
