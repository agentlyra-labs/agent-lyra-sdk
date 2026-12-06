import { execFile, spawn } from "node:child_process";
import { appendFile, lstat, mkdir, open, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { migrateEngineeringMemory } from "../memory/engineering.js";

const exec = promisify(execFile);
const windows = process.platform === "win32";
const scripts = windows ? "Scripts" : "bin";
const ctxLoopVersion = "0.3.3";

export async function ctxLoopExecutable(root, env = process.env) {
  if (env.LYRA_CTXLOOP_EXECUTABLE) return env.LYRA_CTXLOOP_EXECUTABLE;
  const managed = join(root, ".lyra", "ctxloop", "venv", scripts, windows ? "ctxloop.exe" : "ctxloop");
  if ((await lstat(managed).catch(() => null))?.isFile()) return managed;
  return "ctxloop";
}

export async function ctxLoopCommand(root, args, timeout = 10_000) {
  return (await exec(await ctxLoopExecutable(root), args, {
    cwd: root, windowsHide: true, timeout, maxBuffer: 1024 * 1024,
    env: { ...process.env, PYTHONUTF8: "1" },
  })).stdout.trim();
}

async function ctxLoopMemoryRequest(root, command, fields) {
  const executable = await ctxLoopExecutable(root);
  const payload = JSON.stringify({ contractVersion: 1, ...fields });
  if (Buffer.byteLength(payload) > 65_536) throw new Error("Execution evidence exceeds the size limit.");
  return new Promise((resolve, reject) => {
    const child = execFile(executable, [command], {
      cwd: root, windowsHide: true, timeout: 15_000, maxBuffer: 1024 * 1024,
      env: { ...process.env, PYTHONUTF8: "1" },
    }, (error, stdout) => {
      if (error) return reject(new Error("CtxLoop could not record execution evidence. Check the local Memory Engine setup."));
      try {
        const result = JSON.parse(stdout);
        if (result.contractVersion !== 1) throw new Error();
        resolve(result);
      } catch {
        reject(new Error("CtxLoop returned an invalid execution evidence receipt."));
      }
    });
    child.stdin.on("error", () => {});
    child.stdin.end(payload);
  });
}

export async function submitCtxLoopEvidence(root, runId, value) {
  const { candidate } = await ctxLoopMemoryRequest(root, "memory-evidence", { runId, value });
  if (typeof candidate?.id !== "string") throw new Error("CtxLoop returned an invalid execution evidence receipt.");
  return candidate;
}

export async function extractCtxLoopSuggestions(root, observations) {
  const { candidates } = await ctxLoopMemoryRequest(root, "memory-suggestions", { observations });
  if (!Array.isArray(candidates) || candidates.length > 8) throw new Error("CtxLoop returned invalid execution suggestions.");
  return candidates;
}

export async function ctxLoopStatus(root) {
  try {
    const contract = JSON.parse(await ctxLoopCommand(root, ["contract"]));
    if (supportsCtxLoopContract(contract)) {
      return { installed: true, version: contract.implementationVersion };
    }
  } catch {}
  return { installed: false, issue: "Install a CtxLoop build that supports integration contract 1 and put it on PATH or set LYRA_CTXLOOP_EXECUTABLE." };
}

export function supportsCtxLoopContract(contract) {
  return contract?.name === "ctxloop" && contract.contractVersion === 1 &&
    typeof contract.implementationVersion === "string" && contract.implementationVersion.length > 0 &&
    [["index", "build"], ["offlineReport", "report"]].every(([key, command]) => {
      const operation = contract.operations?.[key];
      return operation?.transport === "cli" && Array.isArray(operation.command) &&
        operation.command.length === 1 && operation.command[0] === command;
    }) &&
    Array.isArray(contract.mcp?.tools) &&
    contract.mcp.tools.some(tool => tool?.name === "ctxloop_pack");
}

function run(executable, args, root) {
  return new Promise((resolve, reject) => {
    const child = spawn(executable, args, {
      cwd: root, stdio: "inherit", windowsHide: true, env: { ...process.env, PYTHONUTF8: "1" },
    });
    child.once("error", reject);
    child.once("close", (code, signal) => resolve(code ?? (signal === "SIGINT" ? 130 : 1)));
  });
}

async function excludeGraphArtifacts(root) {
  const path = join(root, ".graphifyignore");
  const rules = ["/.ctxloop/", "/.lyra/ctxloop/"];
  const stat = await lstat(path).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (stat && !stat.isFile()) throw new Error("CtxLoop needs a regular .graphifyignore file.");
  const current = stat ? await readFile(path, "utf8") : "";
  const lines = current.split(/\r?\n/);
  const missing = rules.filter(rule => !lines.includes(rule));
  if (missing.length) {
    const newline = current.includes("\r\n") ? "\r\n" : "\n";
    const separator = current && !current.endsWith("\n") ? newline : "";
    await appendFile(path, separator + missing.join(newline) + newline);
  }
}

export async function refreshCtxLoop(root) {
  await indexCtxLoop(root);
  await ctxLoopCommand(root, ["report"], 180_000);
}

export async function indexCtxLoop(root) {
  await excludeGraphArtifacts(root);
  await ctxLoopCommand(root, ["build", "--json"], 180_000);
}

export async function setupCtxLoop(root) {
  const folder = join(root, ".lyra", "ctxloop");
  await mkdir(folder, { recursive: true });
  const lockPath = join(folder, "setup.lock");
  const lock = await open(lockPath, "wx").catch(error => {
    if (error.code === "EEXIST") throw new Error("CtxLoop setup is already running. Retry after it finishes.");
    throw error;
  });
  try {
    await writeFile(join(folder, ".gitignore"), "*\n!.gitignore\n", { flag: "wx" }).catch(error => {
      if (error.code !== "EEXIST") throw error;
    });
    const dependency = await ctxLoopStatus(root);
    if (!dependency.installed) {
      if (process.env.LYRA_CTXLOOP_EXECUTABLE) throw new Error(dependency.issue);
      const python = process.env.LYRA_PYTHON || (windows ? "py.exe" : "python3");
      const venv = join(folder, "venv");
      const interpreter = join(venv, scripts, windows ? "python.exe" : "python");
      try {
        if (await run(python, ["-m", "venv", venv], root) !== 0 ||
            await run(interpreter, ["-m", "pip", "install", "ctxloop==" + ctxLoopVersion], root) !== 0) {
          throw new Error("Could not install CtxLoop " + ctxLoopVersion + ".");
        }
      } catch (error) {
        if (error.code === "ENOENT") throw new Error("Install Python 3.10 or newer, then retry CtxLoop setup.");
        throw error;
      }
      const installed = await ctxLoopStatus(root);
      if (!installed.installed || installed.version !== ctxLoopVersion) {
        throw new Error("Could not verify the installed CtxLoop " + ctxLoopVersion + " contract.");
      }
    }
    await refreshCtxLoop(root);
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

export async function runGraph(args, root = process.cwd()) {
  if (args[0] === "migrate-memory" && args.length === 1) {
    console.log(JSON.stringify(await migrateEngineeringMemory(root)));
    return;
  }
  if (args[0] === "setup" && args.length === 1) {
    await setupCtxLoop(root);
    console.log("Graph and report are ready in Workbench → Intelligence → CtxLoop.");
    return;
  }
  if (!args.length || args[0] === "--help") {
    console.log("Usage: agent-lyra graph setup | agent-lyra graph migrate-memory | agent-lyra graph <CtxLoop command> [options]");
  }
  const dependency = await ctxLoopStatus(root);
  if (!dependency.installed) {
    if (args.length && args[0] !== "--help") throw new Error(dependency.issue);
    console.log(dependency.issue);
    return;
  }
  if (args[0] === "build" && !args.includes("--help") && !args.includes("-h")) await excludeGraphArtifacts(root);
  const command = args.length ? args : ["--help"];
  process.exitCode = await run(await ctxLoopExecutable(root), command, root);
}
