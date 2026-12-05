import { createHash } from "node:crypto";
import { lstat, readFile, realpath } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const manifest = JSON.parse(await readFile(new URL("./UPSTREAM.json", import.meta.url), "utf8"));
const engineVersion = manifest.version;

function blobHash(bytes) {
  return createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
}

export const bundledMemoryEngine = Object.freeze({ source: "bundled", version: engineVersion, revision: manifest.commit });

export async function resolveMemoryEngine(directory) {
  const canonical = await realpath(directory).catch(() => null);
  if (!canonical || !(await lstat(canonical)).isDirectory()) {
    throw new Error("Set LYRA_MEMORY_ENGINE_DIR to the pinned Memory Engine checkout.");
  }
  const metadata = JSON.parse(await readFile(join(canonical, "package.json"), "utf8"));
  if (metadata.name !== "@naubadnithinkumar/memory-engine" || metadata.version !== engineVersion) {
    throw new Error("The independent Memory Engine checkout must use version " + engineVersion + ".");
  }
  for (const [file, expected] of Object.entries(manifest.gitBlobs)) {
    const path = join(canonical, file);
    if (!(await lstat(path)).isFile()) throw new Error("Memory Engine files must be regular files.");
    const bytes = await readFile(path);
    const normalized = Buffer.from(bytes.toString("utf8").replace(/\r\n/g, "\n"));
    if (blobHash(bytes) !== expected && blobHash(normalized) !== expected) {
      throw new Error("The independent Memory Engine does not match the pinned source revision.");
    }
  }
  const module = await import(pathToFileURL(join(canonical, "standalone.js")).href);
  return { open: module.openLocalMemoryStore, version: engineVersion, revision: manifest.commit };
}
