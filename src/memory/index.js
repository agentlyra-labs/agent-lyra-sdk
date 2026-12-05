import { openLocalMemoryStore } from "./local-store.js";
import { engineeringMemoryEnabled } from "./engineering.js";
import { resolveMemoryEngine } from "./external-engine.js";
export async function openMemoryStore(root = process.cwd(), { forceKeyword = false } = {}) {
  if (process.env.LYRA_MEMORY === "off") throw new Error("Local memory is disabled by LYRA_MEMORY=off.");
  if (engineeringMemoryEnabled()) {
    const directory = process.env.LYRA_MEMORY_ENGINE_DIR?.trim();
    if (!directory) throw new Error("Engineering memory requires a pinned independent Memory Engine checkout in LYRA_MEMORY_ENGINE_DIR.");
    const engine = await resolveMemoryEngine(directory);
    return engine.open(root, { forceKeyword });
  }
  return openLocalMemoryStore(root, { forceKeyword, namespace: ".lyra" });
}
