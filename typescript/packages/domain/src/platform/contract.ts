/**
 * Checks messages against the JSON Schemas in shared/schemas, the contract with the Java engine.
 * Only the keywords those schemas use are implemented.
 */
import * as fs from "node:fs";
import * as path from "node:path";

export interface Schema {
  readonly type: "object" | "array" | "string" | "integer" | "boolean";
  readonly required?: readonly string[];
  readonly additionalProperties?: boolean;
  readonly properties?: Readonly<Record<string, Schema>>;
  readonly items?: Schema;
  readonly minItems?: number;
  readonly minimum?: number;
  readonly pattern?: string;
  readonly enum?: readonly string[];
}

export interface Violation {
  readonly field: string;
  readonly message: string;
}

const TYPE_CHECKS: Readonly<Record<Schema["type"], (value: unknown) => boolean>> = {
  object: (value) => typeof value === "object" && value !== null && !Array.isArray(value),
  array: (value) => Array.isArray(value),
  string: (value) => typeof value === "string",
  integer: (value) => Number.isInteger(value),
  boolean: (value) => typeof value === "boolean",
};

/** Searches upwards, so the same code works from the sources, from dist/ and from build/. */
function schemaDirectory(): string {
  let current = __dirname;
  while (current !== path.dirname(current)) {
    const candidate = path.join(current, "shared", "schemas");
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- built from __dirname only
    if (fs.existsSync(candidate)) {
      return candidate;
    }
    current = path.dirname(current);
  }
  throw new Error("shared/schemas was not found above " + __dirname);
}

export function loadSchema(name: "order" | "pricing-response"): Schema {
  const file = path.join(schemaDirectory(), `${name}.schema.json`);
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- name is one of two literals
  return JSON.parse(fs.readFileSync(file, "utf8")) as Schema;
}

function scalarProblem(schema: Schema, value: unknown): string | undefined {
  if (schema.minimum !== undefined && (value as number) < schema.minimum) {
    return `must be at least ${schema.minimum}`;
  }
  // eslint-disable-next-line security/detect-non-literal-regexp -- the pattern comes from the committed schema
  if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(value as string)) {
    return `must match ${schema.pattern}`;
  }
  if (schema.enum !== undefined && !schema.enum.includes(value as string)) {
    return `must be one of ${schema.enum.join(", ")}`;
  }
  return undefined;
}

function checkObject(schema: Schema, value: object): Violation | undefined {
  const present = new Map(Object.entries(value));
  const missing = (schema.required ?? []).find((name) => present.get(name) === undefined);
  if (missing !== undefined) {
    return { field: missing, message: "is required" };
  }
  const known = new Map(Object.entries(schema.properties ?? {}));
  for (const [name, member] of Object.entries(value)) {
    const child = known.get(name);
    if (child === undefined && schema.additionalProperties === false) {
      return { field: name, message: "is not part of the contract" };
    }
    const found = child && member !== undefined ? violation(child, member, name) : undefined;
    if (found) {
      return found;
    }
  }
  return undefined;
}

function checkArray(schema: Schema, value: readonly unknown[], field: string): Violation | undefined {
  if (value.length < (schema.minItems ?? 0)) {
    return { field, message: `needs at least ${schema.minItems} item(s)` };
  }
  const items = schema.items;
  return items ? value.map((item) => violation(items, item, field)).find(Boolean) : undefined;
}

function checkScalar(schema: Schema, value: unknown, field: string): Violation | undefined {
  const message = scalarProblem(schema, value);
  return message === undefined ? undefined : { field, message };
}

/** The first way in which value breaks the schema, or undefined when it conforms. */
export function violation(schema: Schema, value: unknown, field = ""): Violation | undefined {
  if (!TYPE_CHECKS[schema.type](value)) {
    return { field, message: `must be of type ${schema.type}` };
  }
  if (schema.type === "object") {
    return checkObject(schema, value as object);
  }
  if (schema.type === "array") {
    return checkArray(schema, value as unknown[], field);
  }
  return checkScalar(schema, value, field);
}
