import { chmod, link, lstat, mkdir, mkdtemp, realpath, rm, rmdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import specification from "./contract.json" with { type: "json" };

export function engineeringMemoryEnabled(env = process.env) {
  return env.LYRA_CTXLOOP === "on" && env.LYRA_MEMORY === "engineering" &&
    (env.LYRA_MEMORY_ADAPTER ?? "coding") === "coding";
}

async function stat(path) {
  return lstat(path).catch(error => {
    if (error.code !== "ENOENT") throw error;
    return null;
  });
}

async function directory(root, namespace, create = false) {
  for (const component of [namespace, "memory"]) {
    root = join(root, component);
    if (create) await mkdir(root, { mode: 0o700 }).catch(error => {
      if (error.code !== "EEXIST") throw error;
    });
    const info = await stat(root);
    if (!info) return null;
    if (!info.isDirectory()) throw new Error("Memory folders must be regular directories.");
  }
  return root;
}

export async function migrateEngineeringMemory(root) {
  const project = await realpath(root);
  const previous = await directory(project, ".lyra");
  const source = previous && join(previous, "memory.db");
  const sourceInfo = source && await stat(source);
  if (!sourceInfo) return { migrated: false, reason: "No existing Lyra memory database." };
  if (!sourceInfo.isFile()) throw new Error("The original memory database must be a regular file.");
  const destination = await directory(project, ".memory-engine", true);
  const target = join(destination, "memory.db");
  if (await stat(target)) throw new Error("The engineering memory database already exists. Preserve both stores for review.");
  await writeFile(join(destination, ".gitignore"), "*\n", { flag: "wx", mode: 0o600 }).catch(error => {
    if (error.code !== "EEXIST") throw error;
  });
  const temp = await mkdtemp(join(previous, ".migration-"));
  const snapshot = join(temp, "memory.db");
  const { DatabaseSync, backup } = await import("node:sqlite");
  try {
    const db = new DatabaseSync(source, { readOnly: true });
    try {
      const current = db.prepare("PRAGMA application_id").get().application_id;
      const version = db.prepare("PRAGMA user_version").get().user_version;
      if (current !== specification.applicationId || version !== specification.version) {
        throw new Error("Use the current Lyra memory engine to upgrade this database first.");
      }
      await backup(db, snapshot);
    } finally {
      db.close();
    }
    const copy = new DatabaseSync(snapshot);
    try {
      copy.exec("PRAGMA journal_mode = DELETE");
      if (copy.prepare("PRAGMA integrity_check").get().integrity_check !== "ok") {
        throw new Error("The copied memory database failed integrity validation.");
      }
    } finally {
      copy.close();
    }
    await chmod(snapshot, 0o600);
    await link(snapshot, target);
    return { migrated: true, originalRetained: true };
  } finally {
    for (const suffix of ["", "-shm", "-wal", "-journal"]) await rm(snapshot + suffix, { force: true });
    await rmdir(temp);
  }
}
