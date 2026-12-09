import { spawn } from "node:child_process";
import { realpath, stat } from "node:fs/promises";

const READ_TOOLS = new Set([
  "lyractx_pack", "lyractx_find", "lyractx_symbol", "lyractx_impact", "lyractx_outline",
  "gs_pack", "gs_find", "gs_symbol", "gs_impact", "gs_outline",
]);

export class LyraCtxProvider {
  constructor({ root, executable = "lyractx", timeout = 30000 } = {}) {
    if (!root || typeof root !== "string") throw new Error("Project root required.");
    if (!Number.isFinite(timeout) || timeout <= 0) throw new Error("Invalid timeout.");
    this.root = root;
    this.executable = executable;
    this.timeout = timeout;
  }

  async call(name, args = {}) {
    if (!READ_TOOLS.has(name)) throw new Error("Unsupported LyraCtx read operation.");
    const root = await realpath(this.root);
    if (!(await stat(root)).isDirectory()) throw new Error("Project root must be a directory.");

    const legacyExecutable = /(?:graphsnip|ctxloop)/i.test(this.executable);
    const legacy = name.startsWith("gs_") || legacyExecutable;
    const toolName = legacy ? name.replace(/^lyractx_/, "gs_") : name;
    const request = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: toolName, arguments: args } });
    if (Buffer.byteLength(request) > 65536) throw new Error("LyraCtx request too large.");

    return new Promise((resolve, reject) => {
      const child = spawn(this.executable, ["serve"], { cwd: root, shell: false, stdio: ["pipe", "pipe", "ignore"] });
      let output = "";
      let settled = false;
      const finish = (error, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error) { child.kill(); reject(error); } else resolve(value);
      };
      const timer = setTimeout(() => finish(new Error("LyraCtx timed out.")), this.timeout);
      child.on("error", () => finish(new Error("LyraCtx executable unavailable.")));
      child.stdin.on("error", () => finish(new Error("LyraCtx request failed.")));
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", chunk => {
        output += chunk;
        if (Buffer.byteLength(output) > 1048576) finish(new Error("LyraCtx response too large."));
      });
      child.on("close", code => {
        if (code !== 0) return finish(new Error("LyraCtx execution failed."));
        try {
          const response = output.trim().split("\n").map(line => JSON.parse(line)).find(item => item.id === 1);
          if (!response || response.error || response.result?.isError || !Array.isArray(response.result?.content)) throw new Error();
          const content = response.result.content.filter(item => item.type === "text" && typeof item.text === "string").map(item => item.text).join("\n");
          finish(null, { content, source: legacy ? "graphsnip" : "lyractx", trusted: false });
        } catch { finish(new Error("LyraCtx returned an invalid or unsuccessful response.")); }
      });
      child.stdin.end(request + "\n");
    });
  }

  pack(task, budget = 4000) {
    if (typeof task !== "string" || !task.trim() || !Number.isInteger(budget) || budget < 1 || budget > 32000) throw new Error("Invalid task or budget.");
    return this.call("lyractx_pack", { task, budget });
  }
}

export { LyraCtxProvider as LyraCtxProviderCompat };
