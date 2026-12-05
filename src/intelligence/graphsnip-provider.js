import { spawn } from "node:child_process";
import { realpath, stat } from "node:fs/promises";

const READ_OPERATIONS = new Set(["pack", "find", "symbol", "impact", "outline"]);

// Optional local provider. No cloud credentials or runtime registration required.
export class GraphSnipProvider {
  constructor({ root, executable = "graphsnip", timeout = 30000, protocol = "graphsnip" } = {}) {
    if (!root || typeof root !== "string") throw new Error("Project root required.");
    if (!Number.isFinite(timeout) || timeout <= 0) throw new Error("Invalid timeout.");
    if (protocol !== "graphsnip" && protocol !== "ctxloop") throw new Error("Invalid context protocol.");
    this.root = root;
    this.executable = executable;
    this.timeout = timeout;
    this.protocol = protocol;
    this.toolPrefix = protocol === "ctxloop" ? "ctxloop_" : "gs_";
  }

  async call(name, args = {}) {
    if (!name.startsWith(this.toolPrefix) || !READ_OPERATIONS.has(name.slice(this.toolPrefix.length))) {
      throw new Error("Unsupported context read operation.");
    }
    const root = await realpath(this.root);
    if (!(await stat(root)).isDirectory()) throw new Error("Project root must be a directory.");
    const request = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } });
    if (Buffer.byteLength(request) > 65536) throw new Error("GraphSnip request too large.");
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
      const timer = setTimeout(() => finish(new Error("GraphSnip timed out.")), this.timeout);
      child.on("error", () => finish(new Error("GraphSnip executable unavailable.")));
      child.stdin.on("error", () => finish(new Error("GraphSnip request failed.")));
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", chunk => {
        output += chunk;
        if (Buffer.byteLength(output) > 1048576) finish(new Error("GraphSnip response too large."));
      });
      child.on("close", code => {
        if (code !== 0) return finish(new Error("GraphSnip execution failed."));
        try {
          const response = output.trim().split("\n").map(line => JSON.parse(line)).find(item => item.id === 1);
          if (!response || response.error || response.result?.isError || !Array.isArray(response.result?.content)) throw new Error();
          const content = response.result.content.filter(item => item.type === "text" && typeof item.text === "string").map(item => item.text).join("\n");
          finish(null, { content, source: this.protocol, trusted: false });
        } catch { finish(new Error("GraphSnip returned an invalid or unsuccessful response.")); }
      });
      child.stdin.end(request + "\n");
    });
  }

  pack(task, budget = 4000) {
    if (typeof task !== "string" || !task.trim() || !Number.isInteger(budget) || budget < 1 || budget > 32000) throw new Error("Invalid task or budget.");
    return this.call(this.toolPrefix + "pack", { task, budget });
  }
}
