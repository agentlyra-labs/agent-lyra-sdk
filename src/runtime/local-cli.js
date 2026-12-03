import { homedir } from "node:os";
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { withProjectMemory } from "../memory/lifecycle.js";
import { withGraphSnipContext } from "../intelligence/lifecycle.js";
import { runAgent } from "./run-agent.js";

export async function openStore(cwd) {
  const { DatabaseSync } = await import("node:sqlite").catch(() => {
    throw new Error("Local agent runs require Node.js 22.13 or newer.");
  });
  const directory = join(cwd, ".lyra", "state");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(join(directory, ".gitignore"), "*\n", { flag: "wx" }).catch((error) => {
    if (error.code !== "EEXIST") throw error;
  });
  const db = new DatabaseSync(join(directory, "runs.sqlite"));
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS events (
      run_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      body TEXT NOT NULL,
      PRIMARY KEY (run_id, seq)
    );
  `);
  return {
    async append(event) {
      const body = JSON.stringify(event);
      db.exec("BEGIN IMMEDIATE");
      try {
        const existing = db.prepare("SELECT body FROM events WHERE run_id = ? AND seq = ?")
          .get(event.run_id, event.seq);
        if (existing) {
          if (existing.body !== body) throw new Error("Conflicting run event.");
        } else {
          const previous = db.prepare("SELECT seq, body FROM events WHERE run_id = ? ORDER BY seq DESC LIMIT 1")
            .get(event.run_id);
          const valid = previous
            ? event.seq === previous.seq + 1 && JSON.parse(previous.body).type === "run.started"
              && event.type !== "run.started"
            : event.seq === 0 && event.type === "run.started";
          if (!valid) throw new Error("Invalid run event sequence.");
          db.prepare("INSERT INTO events (run_id, seq, body) VALUES (?, ?, ?)")
            .run(event.run_id, event.seq, body);
        }
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    async list(runId) {
      return db.prepare("SELECT body FROM events WHERE run_id = ? ORDER BY seq").all(runId)
        .map(({ body }) => JSON.parse(body));
    },
    close() {
      db.close();
    },
  };
}

export function createOpenAIProvider(apiKey, fetchRequest) {
  return {
    async complete(request) {
      const response = await fetchRequest("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        redirect: "error",
        signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({ ...request, max_completion_tokens: 1024 }),
      });
      if (!response.ok) throw new Error(`OpenAI request failed (HTTP ${response.status}).`);
      const result = await response.json();
      const text = result.choices?.[0]?.message?.content;
      if (typeof text !== "string" || !text.trim()) throw new Error("OpenAI returned no text.");
      return {
        text,
        usage: { inputTokens: result.usage?.prompt_tokens, outputTokens: result.usage?.completion_tokens },
      };
    },
  };
}

export async function runLocalCli(argv, {
  cwd = process.cwd(),
  env = process.env,
  output = process.stdout,
  diagnostics = process.stderr,
  fetchRequest = globalThis.fetch,
} = {}) {
  const [group, command, ...args] = argv;
  const statusCommand = group === "run" && command === "status";
  const agentCommand = group === "agent" && command === "run";
  const teamCommand = group === "team" && command === "run";
  if (!statusCommand && !agentCommand && !teamCommand) return false;

  if (args.includes("--help")) {
    const usage = statusCommand
      ? "agent-lyra run status <run-id>"
      : teamCommand
        ? "agent-lyra team run draft-review --model <model> --prompt <text>"
        : "agent-lyra agent run --model <model> --prompt <text>";
    output.write(`Usage: ${usage}\n`);
    return true;
  }

  if (statusCommand) {
    if (args.length !== 1 || !/^[0-9a-f-]{36}$/i.test(args[0])) throw new Error("Provide a valid run ID.");
    const store = await openStore(cwd);
    try {
      const events = await store.list(args[0]);
      if (!events.length) throw new Error(`Run not found: ${args[0]}`);
      output.write(`${JSON.stringify(events.at(-1))}\n`);
    } finally {
      store.close();
    }
    return true;
  }

  if (teamCommand && args.shift() !== "draft-review") {
    throw new Error("Choose the draft-review team. See agent-lyra team run --help.");
  }
  const { values } = parseArgs({
    args,
    options: { model: { type: "string" }, prompt: { type: "string" } },
  });
  if (!values.model?.trim() || !values.prompt?.trim()) throw new Error("--model and --prompt are required.");
  const key = env === process.env ? await readOpenAIKey() : env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("Add an OpenAI API key in Studio or set OPENAI_API_KEY in your terminal.");
  const provider = createOpenAIProvider(key, fetchRequest);
  const stages = teamCommand
    ? [
        { agentId: "draft-writer", system: "Write a first draft that addresses the user's request." },
        { agentId: "draft-reviewer", system: "Review the draft against the user's request and return the improved final text." },
      ]
    : [{ agentId: "local-assistant", system: "You are a helpful local assistant." }];

  const store = await openStore(cwd);
  try {
    const messages = [{ role: "user", content: values.prompt }];
    let text;
    for (const { agentId, system } of stages) {
      const event = await runAgent({
        agentId,
        request: await withProjectMemory(cwd, await withGraphSnipContext(cwd, { model: values.model, messages: [{ role: "system", content: system }, ...messages] }, { env }), { env }),
        provider,
        store,
        onStarted: (runId) => diagnostics.write(teamCommand ? `${agentId} run ID: ${runId}\n` : `Run ID: ${runId}\n`),
      });
      if (event.type === "run.failed") {
        throw new Error("Model request failed. Check your OpenAI key, model access, and network.");
      }
      text = event.data.result.text;
      messages.push({ role: "assistant", content: text });
    }
    output.write(`${text}\n`);
  } finally {
    store.close();
  }
  return true;
}

export async function readOpenAIKey() {
  if (process.env.OPENAI_API_KEY?.trim()) return process.env.OPENAI_API_KEY.trim();
  const directory = join(homedir(), ".agent-lyra");
  const path = join(directory, "providers.json");
  try {
    if (!(await lstat(directory)).isDirectory() || !(await lstat(path)).isFile()) return undefined;
    const { OPENAI_API_KEY: key } = JSON.parse(await readFile(path, "utf8"));
    return typeof key === "string" ? key.trim() : undefined;
  } catch (error) {
    if (error.code === "ENOENT") return undefined;
    throw new Error("Studio could not read the saved OpenAI credential.");
  }
}
