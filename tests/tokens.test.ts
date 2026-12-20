import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { buildTokens } from "../src/build-tokens.ts";

type Json = string | number | boolean | null | Json[] | JsonObject;
type JsonObject = { [key: string]: Json };

const root = new URL("..", import.meta.url);
const readText = (path: string) => readFileSync(new URL(path, root), "utf8");
const tokens = JSON.parse(readText("tokens/tokens.json")) as JsonObject;

const DTCG_TYPES = new Set([
  "color",
  "dimension",
  "fontFamily",
  "fontWeight",
  "duration",
  "cubicBezier",
  "number",
  "strokeStyle",
  "border",
  "transition",
  "shadow",
  "gradient",
  "typography",
]);
const DOLLAR_KEYS = new Set(["$value", "$type", "$description", "$schema"]);
const ACCENTS = ["teal", "green", "plum", "vermilion", "graphite"] as const;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const ALIAS = /^\{([^{}]+)\}$/;

// Every role tests/contrast.test.ts reads, plus accent-ring from its accent role list.
const CONTRAST_ROLES = [
  "ink",
  "bg",
  "surface",
  "surface-subtle",
  "well",
  "surface-menu",
  "ink-muted",
  "ink-faint",
  "icon-base",
  "icon-muted",
  "accent",
  "accent-ring",
  "accent-text",
  "accent-selected",
  "focus",
  "state-info-fg",
  "state-info-bg",
  "state-success-fg",
  "state-success-bg",
  "state-warning-fg",
  "state-warning-bg",
  "state-danger-fg",
  "state-danger-bg",
] as const;

function isObject(value: Json | undefined): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isToken(value: Json | undefined): value is JsonObject {
  return isObject(value) && "$value" in value;
}

function tokenAt(path: string): JsonObject {
  let node: Json | undefined = tokens;
  for (const key of path.split(".")) {
    if (!isObject(node)) break;
    node = node[key];
  }
  if (!isToken(node)) throw new Error(`missing token ${path}`);
  return node;
}

function resolve(path: string, seen = new Set<string>()): { type: string; value: Json } {
  if (seen.has(path)) throw new Error(`alias cycle at ${path}`);
  seen.add(path);
  const node = tokenAt(path);
  const raw = node.$value;
  const alias = typeof raw === "string" ? ALIAS.exec(raw)?.[1] : undefined;
  if (alias === undefined) return { type: String(node.$type), value: raw ?? null };
  const resolved = resolve(alias, seen);
  if (resolved.type !== node.$type) throw new Error(`${path} aliases a ${resolved.type} token as ${node.$type}`);
  return resolved;
}

function checkShape(type: string, value: Json, where: string): void {
  switch (type) {
    case "color":
      expect(typeof value === "string" && HEX.test(value), `${where}: color is a hex string`).toBe(true);
      break;
    case "dimension":
      expect(typeof value === "string" && /^-?\d+(?:\.\d+)?(?:px|ch|rem|em|%)?$/.test(value), `${where}: dimension`).toBe(true);
      break;
    case "fontFamily":
      expect(
        typeof value === "string"
          ? value.length > 0
          : Array.isArray(value) && value.length > 0 && value.every((name) => typeof name === "string" && name.length > 0),
        `${where}: fontFamily`,
      ).toBe(true);
      break;
    case "fontWeight":
      expect(typeof value === "number" && value >= 1 && value <= 1000, `${where}: fontWeight`).toBe(true);
      break;
    case "duration":
      expect(typeof value === "string" && /^\d+(?:\.\d+)?m?s$/.test(value), `${where}: duration`).toBe(true);
      break;
    case "cubicBezier":
      expect(
        typeof value === "string" ? value.length > 0 : Array.isArray(value) && value.length === 4 && value.every((n) => typeof n === "number"),
        `${where}: cubicBezier`,
      ).toBe(true);
      break;
    case "shadow":
    case "gradient":
      expect(
        (typeof value === "string" && value.length > 0) || Array.isArray(value) || isObject(value),
        `${where}: ${type}`,
      ).toBe(true);
      break;
    default:
      break;
  }
}

function validate(node: JsonObject, path: string[], aliases: string[]): void {
  const where = path.join(".") || "tokens.json";
  for (const key of Object.keys(node)) {
    if (!key.startsWith("$")) continue;
    expect(DOLLAR_KEYS.has(key), `${where}: unknown key ${key}`).toBe(true);
    if (key === "$schema") expect(path.length, `${where}: $schema belongs at the root`).toBe(0);
  }
  if (node.$description !== undefined) expect(typeof node.$description, `${where}: $description`).toBe("string");
  if ("$value" in node) {
    expect(typeof node.$type, `${where}: $type`).toBe("string");
    expect(DTCG_TYPES.has(String(node.$type)), `${where}: unknown $type ${node.$type}`).toBe(true);
    const value = node.$value;
    expect(value, `${where}: $value`).not.toBeNull();
    expect(value, `${where}: $value`).not.toBeUndefined();
    if (typeof value === "string" && ALIAS.test(value)) aliases.push(where);
    else checkShape(String(node.$type), value, where);
    return;
  }
  const keys = Object.keys(node).filter((key) => !key.startsWith("$"));
  expect(keys.length, `${where}: group has no tokens`).toBeGreaterThan(0);
  for (const key of keys) {
    const child = node[key];
    expect(isObject(child), `${where}.${key} is a token or group`).toBe(true);
    if (isObject(child)) validate(child, [...path, key], aliases);
  }
}

function colorPaths(node: Json | undefined, base: string, into = new Map<string, string>()): Map<string, string> {
  if (!isObject(node)) return into;
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$") || !isObject(value)) continue;
    if ("$value" in value) into.set(key, `${base}.${key}`);
    else colorPaths(value, `${base}.${key}`, into);
  }
  return into;
}

test("generated files match tokens/tokens.json", () => {
  const { css, theme } = buildTokens();
  expect(css).toBe(readText("bindings/css/tokens.css"));
  expect(theme).toBe(readText("bindings/tailwind/theme.css"));
});

test("tokens.json is valid DTCG and every alias resolves", () => {
  const aliases: string[] = [];
  validate(tokens, [], aliases);
  for (const path of aliases) {
    const { type, value } = resolve(path);
    expect(DTCG_TYPES.has(type), `${path} resolves to a known type`).toBe(true);
    expect(typeof value === "string" && !ALIAS.test(value), `${path} resolves to a value`).toBe(true);
  }
});

describe("contrast roles resolve in tokens.json", () => {
  const color = tokens.color;
  const accent = tokens.accent;
  for (const scheme of ["light", "dark"] as const) {
    for (const name of ACCENTS) {
      test(`${scheme} ${name}`, () => {
        const colorNode = isObject(color) ? color[scheme] : undefined;
        const accentScheme = isObject(accent) ? accent[scheme] : undefined;
        const accentNode = isObject(accentScheme) ? accentScheme[name] : undefined;
        const paths = colorPaths(colorNode, `color.${scheme}`);
        for (const [key, path] of colorPaths(accentNode, `accent.${scheme}.${name}`)) paths.set(key, path);
        for (const role of CONTRAST_ROLES) {
          const path = paths.get(role);
          expect(path, `${role} is defined`).toBeDefined();
          const { type, value } = resolve(path!);
          expect(type, `${role} is a color`).toBe("color");
          expect(typeof value === "string" && HEX.test(value), `${role} resolves to a hex color`).toBe(true);
        }
      });
    }
  }
});
