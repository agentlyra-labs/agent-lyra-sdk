import { readFile } from "node:fs/promises";
import { openMemoryStore } from "./index.js";

export async function runLocalMemory(args, output = process.stdout) {
  const [action, value, flag] = args;
  if (action === "cloud") throw new Error("Cloud memory is not available in the standalone CLI.");
  if (!action || action === "--help") {
    output.write("Usage: agent-lyra memory init | record <json-file> | list | search <query> | inspect <id> | verify <id> <evidence.json> | archive <id> | consolidate <context> | stats | forget <id> --yes\n");
    return;
  }
  const bare = ["init", "list", "stats"].includes(action) && args.length === 1;
  const withValue = ["record", "search", "inspect", "archive", "consolidate"].includes(action) && args.length === 2 && value;
  if (!bare && !withValue && !(action === "verify" && args.length === 3 && value && flag) && !(action === "forget" && args.length === 3 && flag === "--yes" && value)) {
    throw new Error("See agent-lyra memory --help. Forget requires --yes.");
  }
  const store = await openMemoryStore();
  try {
    let result;
    switch (action) {
      case "init": result = { database: store.file, ...store.stats() }; break;
      case "record": result = store.record(JSON.parse((await readFile(value, "utf8")).replace(/^\uFEFF/, ""))); break;
      case "list": result = store.list(); break;
      case "search": result = store.search(value); break;
      case "inspect": result = store.get(value); break;
      case "verify": result = store.verify(value, JSON.parse((await readFile(flag, "utf8")).replace(/^\uFEFF/, ""))); break;
      case "consolidate": result = store.consolidate(value); break;
      case "archive": result = store.archive(value); break;
      case "stats": result = store.stats(); break;
      case "forget": result = store.forget(value) ? { deleted: value } : null; break;
    }
    if (result === null) throw new Error("Memory record was not found.");
    output.write(JSON.stringify(result, null, 2) + "\n");
  } finally { store.close(); }
}
