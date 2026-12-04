import { execFile, spawn } from "node:child_process";
import { appendFile, lstat, mkdir, open, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const windows = process.platform === "win32";
const version = "0.3.0";
const scripts = windows ? "Scripts" : "bin";

export async function graphSnipExecutable(root, env = process.env) {
  if (env.LYRA_CTXLOOP_EXECUTABLE) return env.LYRA_CTXLOOP_EXECUTABLE;
  if (env.LYRA_GRAPHSNIP_EXECUTABLE) return env.LYRA_GRAPHSNIP_EXECUTABLE;
  for (const name of ["ctxloop", "graphsnip"]) {
    const managed = join(root, ".lyra", "graphsnip", "venv", scripts, windows ? name + ".exe" : name);
    if ((await lstat(managed).catch(() => null))?.isFile()) return managed;
  }
  for (const name of ["ctxloop", "graphsnip"]) {
    try { await exec(name, ["--version"], { cwd: root, timeout: 5000, env, windowsHide: true }); return name; } catch {}
  }
  return "ctxloop";
}

export async function graphSnipCommand(root, args, timeout = 10_000) {
  return (await exec(await graphSnipExecutable(root), args, {
    cwd: root, windowsHide: true, timeout, maxBuffer: 1024 * 1024,
    env: { ...process.env, PYTHONUTF8: "1" },
  })).stdout.trim();
}

export async function graphSnipStatus(root) {
  try {
    const actual = (await graphSnipCommand(root, ["--version"])).trim();
    // The pinned 0.3.0 wheel still reports 0.2.1 from its CLI.
    if (["graphsnip 0.2.1", "graphsnip " + version, "ctxloop " + version].includes(actual)) {
      return { installed: true, version: actual.split(/\s+/).at(-1) };
    }
  } catch {}
  return { installed: false, issue: "Run agent-lyra graph setup to install CtxLoop " + version + "." };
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
  const rules = ["/.graphsnip/", "/.lyra/graphsnip/"];
  const stat = await lstat(path).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (stat && !stat.isFile()) throw new Error("GraphSnip needs a regular .graphifyignore file.");
  const current = stat ? await readFile(path, "utf8") : "";
  const lines = current.split(/\r?\n/);
  const missing = rules.filter(rule => !lines.includes(rule));
  if (missing.length) {
    const newline = current.includes("\r\n") ? "\r\n" : "\n";
    const separator = current && !current.endsWith("\n") ? newline : "";
    await appendFile(path, separator + missing.join(newline) + newline);
  }
}

export async function refreshGraphSnip(root) {
  await excludeGraphArtifacts(root);
  await graphSnipCommand(root, ["build"], 180_000);
  await graphSnipCommand(root, ["report"], 180_000);
}

export async function setupGraphSnip(root) {
  const folder = join(root, ".lyra", "graphsnip");
  await mkdir(folder, { recursive: true });
  const lockPath = join(folder, "setup.lock");
  const lock = await open(lockPath, "wx").catch(error => {
    if (error.code === "EEXIST") throw new Error("GraphSnip setup is already running. Retry after it finishes.");
    throw error;
  });
  try {
    await writeFile(join(folder, ".gitignore"), "*\n!.gitignore\n", { flag: "wx" }).catch(error => {
      if (error.code !== "EEXIST") throw error;
    });
    if (!(await graphSnipStatus(root)).installed) {
      if (process.env.LYRA_CTXLOOP_EXECUTABLE || process.env.LYRA_GRAPHSNIP_EXECUTABLE) {
        throw new Error("The configured LYRA_CTXLOOP_EXECUTABLE or LYRA_GRAPHSNIP_EXECUTABLE is unavailable or incompatible.");
      }
      const python = process.env.LYRA_PYTHON || (windows ? "py.exe" : "python3");
      const venv = join(folder, "venv");
      const install = async () => {
        if (await run(python, ["-m", "venv", venv], root)) throw new Error("Could not create a GraphSnip environment.");
        const interpreter = join(venv, scripts, windows ? "python.exe" : "python");
        if (await run(interpreter, ["-m", "pip", "install", "ctxloop==" + version], root)) {
          throw new Error("Could not install CtxLoop " + version + ".");
        }
      };
      await install().catch(error => {
        if (error.code === "ENOENT") throw new Error("Install Python 3.10 or newer, then run agent-lyra graph setup.");
        throw error;
      });
    }
    if (!(await graphSnipStatus(root)).installed) throw new Error("Could not verify the GraphSnip installation.");
    await refreshGraphSnip(root);
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

export async function runGraph(args, root = process.cwd()) {
  if (args[0] === "setup" && args.length === 1) {
    await setupGraphSnip(root);
    console.log("Graph and report are ready in Workbench → Intelligence → Knowledge Graph.");
    return;
  }
  if (!args.length || args[0] === "--help") {
    console.log("Usage: agent-lyra graph setup | agent-lyra graph <GraphSnip command> [options]");
  }
  const dependency = await graphSnipStatus(root);
  if (!dependency.installed) {
    if (args.length && args[0] !== "--help") throw new Error(dependency.issue);
    console.log(dependency.issue);
    return;
  }
  if (args[0] === "build" && !args.includes("--help") && !args.includes("-h")) await excludeGraphArtifacts(root);
  const command = args.length ? args : ["--help"];
  process.exitCode = await run(await graphSnipExecutable(root), command, root);
}
