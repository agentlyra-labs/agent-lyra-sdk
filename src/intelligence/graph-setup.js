import { execFile, spawn } from "node:child_process";
import { appendFile, lstat, mkdir, open, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const windows = process.platform === "win32";
const lyraCtxVersion = "0.4.1";
const scripts = windows ? "Scripts" : "bin";

export async function lyraCtxExecutable(root, env = process.env) {
  if (env.LYRACTX_EXECUTABLE) return env.LYRACTX_EXECUTABLE;
  const managed = join(root, ".lyra", "lyractx", "venv", scripts, windows ? "lyractx.exe" : "lyractx");
  if ((await lstat(managed).catch(() => null))?.isFile()) return managed;
  // Backward-compatible overrides and managed installations.
  if (env.LYRA_CTXLOOP_EXECUTABLE) return env.LYRA_CTXLOOP_EXECUTABLE;
  if (env.LYRA_GRAPHSNIP_EXECUTABLE) return env.LYRA_GRAPHSNIP_EXECUTABLE;
  const legacyManaged = join(root, ".lyra", "graphsnip", "venv", scripts, windows ? "graphsnip.exe" : "graphsnip");
  if ((await lstat(legacyManaged).catch(() => null))?.isFile()) return legacyManaged;
  return env.PATH?.split(join("", "/")).length ? "lyractx" : "lyractx";
}

export async function lyraCtxCommand(root, args, timeout = 10_000) {
  return (await exec(await lyraCtxExecutable(root), args, {
    cwd: root, windowsHide: true, timeout, maxBuffer: 1024 * 1024,
    env: { ...process.env, PYTHONUTF8: "1" },
  })).stdout.trim();
}

export async function lyraCtxStatus(root) {
  try {
    const actual = (await lyraCtxCommand(root, ["--version"])).trim();
    if (/^lyractx\s+\d+(?:\.\d+){2}/i.test(actual) || /^lyractx\s+0\.4\.1$/i.test(actual)) {
      return { installed: true, version: actual.split(/\s+/).at(-1), engine: "lyractx" };
    }
  } catch {}
  try {
    const actual = (await exec(await lyraCtxExecutable(root), ["--version"])).stdout.trim();
    if (["graphsnip 0.2.1", "graphsnip 0.3.0", "ctxloop 0.3.0"].includes(actual)) {
      return { installed: true, version: actual.split(/\s+/).at(-1), engine: "graphsnip-compat" };
    }
  } catch {}
  return { installed: false, issue: `Run agent-lyra graph setup to install LyraCtx ${lyraCtxVersion}.` };
}

// Existing SDK names remain as compatibility exports.
export const graphSnipExecutable = lyraCtxExecutable;
export const graphSnipCommand = lyraCtxCommand;
export const graphSnipStatus = lyraCtxStatus;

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
  const rules = ["/.graphsnip/", "/.lyra/graphsnip/", "/.lyractx/", "/.lyra/lyractx/"];
  const stat = await lstat(path).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (stat && !stat.isFile()) throw new Error("LyraCtx needs a regular .graphifyignore file.");
  const current = stat ? await readFile(path, "utf8") : "";
  const lines = current.split(/\r?\n/);
  const missing = rules.filter(rule => !lines.includes(rule));
  if (missing.length) {
    const newline = current.includes("\r\n") ? "\r\n" : "\n";
    const separator = current && !current.endsWith("\n") ? newline : "";
    await appendFile(path, separator + missing.join(newline) + newline);
  }
}

export async function refreshLyraCtx(root) {
  await excludeGraphArtifacts(root);
  const dependency = await lyraCtxStatus(root);
  if (dependency.engine === "graphsnip-compat") {
    await lyraCtxCommand(root, ["build"], 180_000);
    await lyraCtxCommand(root, ["report"], 180_000);
  } else {
    await lyraCtxCommand(root, ["build"], 180_000);
    await lyraCtxCommand(root, ["report"], 180_000);
  }
}

export async function setupLyraCtx(root) {
  const folder = join(root, ".lyra", "lyractx");
  await mkdir(folder, { recursive: true });
  const lockPath = join(folder, "setup.lock");
  const lock = await open(lockPath, "wx").catch(error => {
    if (error.code === "EEXIST") throw new Error("LyraCtx setup is already running. Retry after it finishes.");
    throw error;
  });
  try {
    await writeFile(join(folder, ".gitignore"), "*\n!.gitignore\n", { flag: "wx" }).catch(error => {
      if (error.code !== "ENOENT" && error.code !== "EEXIST") throw error;
    });
    const dependency = await lyraCtxStatus(root);
    if (dependency.engine !== "lyractx") {
      const python = process.env.LYRA_PYTHON || (windows ? "py.exe" : "python3");
      const venv = join(folder, "venv");
      const install = async () => {
        if (await run(python, ["-m", "venv", venv], root)) throw new Error("Could not create a LyraCtx environment.");
        const interpreter = join(venv, scripts, windows ? "python.exe" : "python");
        if (await run(interpreter, ["-m", "pip", "install", "lyractx==" + lyraCtxVersion], root)) {
          throw new Error("Could not install LyraCtx " + lyraCtxVersion + ".");
        }
      };
      await install().catch(error => {
        if (error.code === "ENOENT") throw new Error("Install Python 3.10 or newer, then run agent-lyra graph setup.");
        throw error;
      });
    }
    const verified = await lyraCtxStatus(root);
    if (verified.engine !== "lyractx") throw new Error("Could not verify the LyraCtx " + lyraCtxVersion + " installation.");
    await refreshLyraCtx(root);
  } finally {
    await lock.close();
    await unlink(lockPath);
  }
}

export async function refreshGraphSnip(root) { return refreshLyraCtx(root); }
export async function setupGraphSnip(root) { return setupLyraCtx(root); }

export async function runGraph(args, root = process.cwd()) {
  if (args[0] === "setup" && args.length === 1) {
    await setupLyraCtx(root);
    console.log("LyraCtx graph and report are ready in Workbench → Intelligence → Knowledge Graph.");
    return;
  }
  if (!args.length || args[0] === "--help") {
    console.log("Usage: agent-lyra graph setup | agent-lyra graph <LyraCtx command> [options]");
  }
  const dependency = await lyraCtxStatus(root);
  if (!dependency.installed) {
    if (args.length && args[0] !== "--help") throw new Error(dependency.issue);
    console.log(dependency.issue);
    return;
  }
  if (args[0] === "build" && !args.includes("--help") && !args.includes("-h")) await excludeGraphArtifacts(root);
  const command = args.length ? args : ["--help"];
  process.exitCode = await run(await lyraCtxExecutable(root), command, root);
}
