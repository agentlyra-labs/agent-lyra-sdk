import { openLocalMemoryStore } from "./local-store.js";
export async function openMemoryStore(root = process.cwd(), { forceKeyword = false } = {}) {
  if (process.env.LYRA_MEMORY === "off") throw new Error("Local memory is disabled by LYRA_MEMORY=off.");
  return openLocalMemoryStore(root, { forceKeyword, namespace: ".lyra" });
}
