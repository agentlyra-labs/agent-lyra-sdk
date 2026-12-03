import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const SETTING = "chat.agentFilesLocations";
const AGENTS = ".lyra/agents";

function tokenize(source) {
  const masked = source.split("");
  const tokens = [];
  for (let i = 0; i < source.length;) {
    const ch = source[i];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (ch === "/" && source[i + 1] === "/") {
      let j = i + 2;
      while (j < source.length && source[j] !== "\n") j += 1;
      for (let k = i; k < j; k += 1) masked[k] = " ";
      i = j;
      continue;
    }
    if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end < 0) throw new Error("Unterminated comment in VS Code settings.json.");
      const j = end + 2;
      for (let k = i; k < j; k += 1) if (masked[k] !== "\n" && masked[k] !== "\r") masked[k] = " ";
      i = j;
      continue;
    }
    if (ch === '"') {
      const start = i++;
      while (i < source.length) {
        if (source[i] === "\\") { i += 2; continue; }
        if (source[i++] === '"') break;
      }
      tokens.push({ kind: "string", value: JSON.parse(source.slice(start, i)), start, end: i });
      continue;
    }
    if ("{}[]:,".includes(ch)) {
      tokens.push({ kind: ch, start: i, end: i + 1 });
      i += 1;
      continue;
    }
    const start = i++;
    while (i < source.length && !/[\s{}\[\]:,\/]/.test(source[i])) i += 1;
    tokens.push({ kind: "literal", start, end: i });
  }
  for (let i = 0; i < tokens.length - 1; i += 1) {
    if (tokens[i].kind === "," && ["}", "]"].includes(tokens[i + 1].kind)) {
      masked[tokens[i].start] = " ";
    }
  }
  return { tokens, value: JSON.parse(masked.join("")) };
}

function valueEnd(tokens, index) {
  const opening = tokens[index]?.kind;
  if (!["{", "["].includes(opening)) return index + 1;
  const stack = [];
  for (let i = index; i < tokens.length; i += 1) {
    const kind = tokens[i].kind;
    if (kind === "{" || kind === "[") stack.push(kind);
    if (kind === "}" || kind === "]") {
      const expected = kind === "}" ? "{" : "[";
      if (stack.pop() !== expected) throw new Error("Invalid VS Code settings.json structure.");
      if (!stack.length) return i + 1;
    }
  }
  throw new Error("Unclosed JSON container in VS Code settings.json.");
}

function objectAt(tokens, opening) {
  if (tokens[opening]?.kind !== "{") throw new Error("Expected object in VS Code settings.json.");
  const properties = [];
  let i = opening + 1;
  while (i < tokens.length && tokens[i].kind !== "}") {
    const key = tokens[i];
    if (key.kind !== "string" || tokens[i + 1]?.kind !== ":") {
      throw new Error("Invalid VS Code settings.json property.");
    }
    const valueStart = i + 2;
    const endIndex = valueEnd(tokens, valueStart);
    properties.push({ key: key.value, valueStart, endIndex });
    i = endIndex;
    if (tokens[i]?.kind === ",") i += 1;
    else if (tokens[i]?.kind !== "}") throw new Error("Invalid VS Code settings.json separator.");
  }
  if (tokens[i]?.kind !== "}") throw new Error("Unclosed VS Code settings.json object.");
  return { properties, closeIndex: i, opening };
}

function insertProperty(source, tokens, object, name, value) {
  const close = tokens[object.closeIndex].start;
  const open = tokens[object.opening].start;
  const lineStart = source.lastIndexOf("\n", open - 1) + 1;
  const indent = (/^\s*/.exec(source.slice(lineStart, open)) || [""])[0];
  const first = object.properties[0];
  const childIndent = first
    ? (/^\s*/.exec(source.slice(source.lastIndexOf("\n", tokens[first.valueStart].start - 1) + 1)) || [indent + "  "])[0]
    : indent + "  ";
  const row = "\n" + childIndent + JSON.stringify(name) + ": " + value + "\n" + indent;
  let updated = source.slice(0, close) + row + source.slice(close);
  const last = object.properties.at(-1);
  if (last && tokens[object.closeIndex - 1]?.kind !== ",") {
    const end = tokens[last.endIndex - 1].end;
    updated = updated.slice(0, end) + "," + updated.slice(end);
  }
  return updated;
}

/**
 * Register Lyra agent discovery in the current VS Code workspace.
 * Preserve existing JSONC comments, other settings, and unrelated providers.
 */
export async function ensureVSCodeAgentDiscovery(root) {
  const directory = join(root, ".vscode");
  const file = join(directory, "settings.json");
  await mkdir(directory, { recursive: true });
  const stat = await lstat(file).catch(error => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (stat && !stat.isFile()) throw new Error("Expected regular VS Code settings file: " + file);
  if (!stat) {
    await writeFile(file, JSON.stringify({ [SETTING]: { [AGENTS]: true } }, null, 2) + "\n", { flag: "wx" });
    return true;
  }

  const original = await readFile(file, "utf8");
  const source = original.trim() ? original : "{}";
  const { tokens, value } = tokenize(source);
  if (!value || Array.isArray(value) || typeof value !== "object") {
    throw new Error("VS Code settings.json must contain an object.");
  }
  if (value[SETTING]?.[AGENTS] === true) return false;

  const rootObject = objectAt(tokens, 0);
  const entry = rootObject.properties.find(property => property.key === SETTING);
  let updated;
  if (!entry) {
    updated = insertProperty(source, tokens, rootObject, SETTING, JSON.stringify({ [AGENTS]: true }));
  } else {
    if (!value[SETTING] || Array.isArray(value[SETTING]) || typeof value[SETTING] !== "object") {
      throw new Error(SETTING + " must be an object in VS Code settings.json.");
    }
    const nested = objectAt(tokens, entry.valueStart);
    const agentEntry = nested.properties.find(property => property.key === AGENTS);
    if (agentEntry) {
      const start = tokens[agentEntry.valueStart].start;
      const end = tokens[agentEntry.endIndex - 1].end;
      updated = source.slice(0, start) + "true" + source.slice(end);
    } else {
      updated = insertProperty(source, tokens, nested, AGENTS, "true");
    }
  }
  // Validate the generated JSONC before replacing the workspace configuration.
  tokenize(updated);
  await writeFile(file, updated, "utf8");
  return true;
}
