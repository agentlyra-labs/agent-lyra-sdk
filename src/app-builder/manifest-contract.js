import { assertValueSchema } from "./value-schema.js";

const modes = new Set(["in-process", "local-process", "remote"]);
const identifier = /^[a-z][a-z0-9-]*$/;
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isIdentifier = (value) => typeof value === "string" && identifier.test(value);

export function validateAppManifest(manifest) {
  if (!isRecord(manifest) || manifest.version !== "1.0") {
    throw new Error('Application manifest requires version "1.0".');
  }
  const { application, capabilities, actions } = manifest;
  if (!isRecord(application) || !isIdentifier(application.id) ||
      typeof application.name !== "string" || !application.name.trim()) {
    throw new Error("Application requires a valid id and a name.");
  }
  if (!Array.isArray(capabilities) || !Array.isArray(actions)) {
    throw new Error("Capabilities and actions must be arrays.");
  }

  const capabilityIds = new Set();
  for (const capability of capabilities) {
    if (!isRecord(capability) || !isIdentifier(capability.id) || !isIdentifier(capability.adapterId) ||
        !modes.has(capability.executionMode)) {
      throw new Error("Each capability requires an id, adapterId, and supported executionMode.");
    }
    if (capabilityIds.has(capability.id)) throw new Error(`Duplicate capability: ${capability.id}.`);
    for (const key of ["inputSchema", "outputSchema"]) {
      if (Object.hasOwn(capability, key)) assertValueSchema(capability[key], `${capability.id} ${key}`);
    }
    capabilityIds.add(capability.id);
  }
  const actionIds = new Set();
  for (const action of actions) {
    if (!isRecord(action) || !isIdentifier(action.id) || !isIdentifier(action.capabilityId)) {
      throw new Error("Each action requires an id and capabilityId.");
    }
    if (actionIds.has(action.id)) throw new Error(`Duplicate action: ${action.id}.`);
    if (!capabilityIds.has(action.capabilityId)) {
      throw new Error(`Action ${action.id} refers to unknown capability ${action.capabilityId}.`);
    }
    actionIds.add(action.id);
  }
  return { id: application.id, capabilityCount: capabilityIds.size, actionCount: actionIds.size };
}

