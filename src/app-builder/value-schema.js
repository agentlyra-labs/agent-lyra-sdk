const scalarTypes = new Set(["string", "boolean", "number", "integer", "null"]);
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function isScalarSchema(schema) {
  return isObject(schema) && scalarTypes.has(schema.type) && Object.keys(schema).length === 1;
}

export function assertValueSchema(schema, label) {
  if (isScalarSchema(schema)) return;
  if (!isObject(schema) || schema.type !== "object" || !isObject(schema.properties) ||
      Object.keys(schema).some((key) => !["type", "properties", "required", "additionalProperties"].includes(key)) ||
      (schema.additionalProperties !== undefined && typeof schema.additionalProperties !== "boolean") ||
      !Object.values(schema.properties).every(isScalarSchema)) {
    throw new Error(`${label} must be a scalar schema or a flat object schema with scalar properties.`);
  }
  if (schema.required !== undefined &&
      (!Array.isArray(schema.required) || new Set(schema.required).size !== schema.required.length ||
       schema.required.some((key) => typeof key !== "string" || !Object.hasOwn(schema.properties, key)))) {
    throw new Error(`${label} required entries must be unique declared properties.`);
  }
}

function matchesScalar(value, type) {
  if (type === "null") return value === null;
  if (type === "integer") return Number.isInteger(value);
  if (type === "number") return Number.isFinite(value);
  return typeof value === type;
}

export function matchesValueSchema(value, schema) {
  if (schema.type !== "object") return matchesScalar(value, schema.type);
  if (!isObject(value) || (schema.required ?? []).some((key) => !Object.hasOwn(value, key))) return false;
  return Object.entries(value).every(([key, entry]) =>
    Object.hasOwn(schema.properties, key)
      ? matchesScalar(entry, schema.properties[key].type)
      : schema.additionalProperties !== false);
}
