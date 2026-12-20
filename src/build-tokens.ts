// Generates bindings/css/tokens.css and bindings/tailwind/theme.css from tokens/tokens.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

type Json = string | number | boolean | null | Json[] | JsonObject;
type JsonObject = { [key: string]: Json };
type Resolved = { type: string; value: Json };

const ACCENTS = ["teal", "green", "plum", "vermilion", "graphite"] as const;
const ALIAS = /^\{([^{}]+)\}$/;
const TOKENS_URL = new URL("../tokens/tokens.json", import.meta.url);

const HEADER = `/*
 * anti-slop-ui tokens
 *
 * This is the only file that may contain raw colors, gradients, and shadows.
 * Every other stylesheet uses these roles through var(--name).
 *
 * <html data-color-scheme="light|dark" data-accent="teal|green|plum|vermilion|graphite">
 * :root falls back to light and teal.
 *
 * Control surfaces (elevation, overlays, sheen, switch) are copied from
 * OpenCode packages/ui v2 tokens (MIT, Copyright (c) 2025 opencode;
 * see THIRD_PARTY.md), with their palette names resolved to hex.
 * tests/contrast.test.ts checks text and fill pairs for every scheme and accent.
 */`;

const FONT_FACES = `@font-face {
  font-family: "IBM Plex Sans Variable";
  font-style: normal;
  font-display: swap;
  font-weight: 100 700;
  src: url("fonts/ibm-plex-sans-latin-ext-wght-normal.woff2") format("woff2-variations");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}

@font-face {
  font-family: "IBM Plex Sans Variable";
  font-style: normal;
  font-display: swap;
  font-weight: 100 700;
  src: url("fonts/ibm-plex-sans-latin-wght-normal.woff2") format("woff2-variations");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}

@font-face {
  font-family: "IBM Plex Mono";
  font-style: normal;
  font-display: swap;
  font-weight: 400;
  src: url("fonts/ibm-plex-mono-latin-400-normal.woff2") format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}`;

export function buildTokens(): { css: string; theme: string } {
  const root = JSON.parse(readFileSync(TOKENS_URL, "utf8")) as JsonObject;
  return { css: buildCss(root), theme: buildTheme(root) };
}

function buildCss(root: JsonObject): string {
  const out: string[] = [HEADER, "", FONT_FACES, ""];
  out.push(sectionComment(group(root, "color", "light")), "", ...schemeCss(root, "light"), "");
  out.push(sectionComment(group(root, "color", "dark")), "", ...schemeCss(root, "dark"), "");
  out.push(sectionComment(group(root, "accent")), "", ...accentsCss(root));
  out.push(sectionComment(group(root, "layer")), "", ":root {", ...declarations(root, group(root, "layer")), "}", "");
  out.push(...scaleCss(root));
  return out.join("\n") + "\n";
}

function schemeCss(root: JsonObject, scheme: "light" | "dark"): string[] {
  const selector = scheme === "light" ? ':root,\n[data-color-scheme="light"]' : '[data-color-scheme="dark"]';
  const color = group(root, "color", scheme);
  const out: string[] = [`${selector} {`, `  color-scheme: ${scheme};`];
  const emitGroup = (node: JsonObject, label: string) => {
    out.push("");
    if (typeof node.$description === "string") out.push(`  /* ${node.$description} */`);
    out.push(...declarations(root, node, "  ", label));
  };
  for (const [name, node] of children(color)) {
    if (name !== "overlays") emitGroup(asGroup(node, name), name);
  }
  emitGroup(group(root, "elevation", scheme), "elevation");
  emitGroup(group(color, "overlays"), "overlays");
  out.push("}");
  return out;
}

function accentsCss(root: JsonObject): string[] {
  const out: string[] = [];
  for (const accent of ACCENTS) {
    const selector = accent === "teal" ? ':root,\n[data-accent="teal"]' : `[data-accent="${accent}"]`;
    out.push(`${selector} {`, ...declarations(root, group(root, "accent", "light", accent)), "}", "");
  }
  for (const accent of ACCENTS) {
    const selector =
      accent === "teal"
        ? '[data-color-scheme="dark"]:not([data-accent]),\n[data-color-scheme="dark"][data-accent="teal"]'
        : `[data-color-scheme="dark"][data-accent="${accent}"]`;
    out.push(`${selector} {`, ...declarations(root, group(root, "accent", "dark", accent)), "}", "");
  }
  return out;
}

function scaleCss(root: JsonObject): string[] {
  const scale = group(root, "scale");
  const out = [sectionComment(scale), "", ":root {"];
  let first = true;
  for (const [name, node] of children(scale)) {
    const scaleGroup = asGroup(node, name);
    if (!first) out.push("");
    first = false;
    out.push(`  /* ${String(scaleGroup.$description)} */`);
    for (const [property, value] of scaleEntries(root, name, scaleGroup)) out.push(`  --${property}: ${value};`);
  }
  out.push("}");
  return out;
}

// Scale groups name CSS variables by prefix: radius-0, space-4, font-sans, duration-fast, measure.
function scaleEntries(root: JsonObject, name: string, node: JsonObject): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  const prefix = name === "layout" ? "" : name === "radius" || name === "control" || name === "space" ? `${name}-` : undefined;
  if (prefix !== undefined) {
    for (const [key, value] of children(node)) entries.push([`${prefix}${key}`, cssValue(root, asToken(value, `${name}.${key}`))]);
    return entries;
  }
  const leading = name === "type" ? group(node, "leading") : {};
  const paired = new Set<string>();
  for (const [sub, subNode] of children(node)) {
    if (name === "type" && sub === "leading") continue;
    for (const [key, value] of children(asGroup(subNode, sub))) {
      entries.push([`${sub}-${key}`, cssValue(root, asToken(value, `${name}.${sub}.${key}`))]);
      const lead = leading[key];
      if (sub === "text" && lead !== undefined) {
        paired.add(key);
        entries.push([`leading-${key}`, cssValue(root, asToken(lead, `type.leading.${key}`))]);
      }
    }
  }
  for (const [key, value] of children(leading)) {
    if (!paired.has(key)) entries.push([`leading-${key}`, cssValue(root, asToken(value, `type.leading.${key}`))]);
  }
  return entries;
}

function declarations(root: JsonObject, node: JsonObject, indent = "  ", label = ""): string[] {
  return children(node).map(([key, value]) => `${indent}--${key}: ${cssValue(root, asToken(value, label ? `${label}.${key}` : key))};`);
}

function sectionComment(node: JsonObject): string {
  return `/* ${String(node.$description)} */`;
}

function buildTheme(root: JsonObject): string {
  const out = [
    "/* Generated by src/build-tokens.ts from tokens/tokens.json. Do not edit. */",
    "",
    "@theme {",
    "  --color-*: initial;",
    "  --shadow-*: initial;",
    "  --text-shadow-*: initial;",
    "  --radius-*: initial;",
    "  --text-*: initial;",
    "  --leading-*: initial;",
    "  --font-*: initial;",
    "  --font-weight-*: initial;",
    "}",
    "",
    "@theme inline {",
  ];
  const mappings: Array<[string, string]> = [];
  const map = (name: string, source: string) => mappings.push([name, `var(${source})`]);

  for (const [groupName, node] of children(group(root, "color", "light"))) {
    for (const [key, value] of children(asGroup(node, groupName))) {
      if (asToken(value, key).$type === "color") map(`--color-${key}`, `--${key}`);
    }
  }
  for (const [key] of children(group(root, "accent", "light", "teal"))) map(`--color-${key}`, `--${key}`);

  for (const [key] of children(group(root, "elevation", "light"))) {
    if (key === "text-shadow-primary") map("--text-shadow-primary", "--text-shadow-primary");
    else if (key.startsWith("elevation-")) map(`--shadow-${key.slice("elevation-".length)}`, `--${key}`);
  }

  for (const [key] of children(group(root, "scale", "radius"))) map(`--radius-${key}`, `--radius-${key}`);

  const type = group(root, "scale", "type");
  const leading = new Set(children(group(type, "leading")).map(([key]) => key));
  for (const [key] of children(group(type, "text"))) {
    map(`--text-${key}`, `--text-${key}`);
    if (leading.has(key)) mappings.push([`--text-${key}--line-height`, `var(--leading-${key})`]);
  }
  for (const [key] of children(group(type, "leading"))) map(`--leading-${key}`, `--leading-${key}`);
  for (const [key] of children(group(type, "font"))) map(`--font-${key}`, `--font-${key}`);
  for (const [key] of children(group(type, "weight"))) map(`--font-weight-${key}`, `--weight-${key}`);
  for (const [key] of children(group(type, "tracking"))) map(`--tracking-${key}`, `--tracking-${key}`);
  for (const [key] of children(group(root, "scale", "motion", "ease"))) map(`--ease-${key}`, `--ease-${key}`);

  for (const [name, value] of mappings) out.push(`  ${name}: ${value};`);
  out.push("}", "");
  return out.join("\n");
}

function isObject(value: Json | undefined): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isToken(value: Json | undefined): value is JsonObject {
  return isObject(value) && "$value" in value;
}

function at(root: JsonObject, path: string[]): Json {
  let node: Json | undefined = root;
  for (const key of path) {
    if (!isObject(node)) throw new Error(`tokens.json: ${path.join(".")} is not a group`);
    node = node[key];
  }
  if (node === undefined) throw new Error(`tokens.json: missing ${path.join(".")}`);
  return node;
}

function group(root: JsonObject, ...path: string[]): JsonObject {
  const node = at(root, path);
  if (!isObject(node) || isToken(node)) throw new Error(`tokens.json: ${path.join(".")} is not a group`);
  return node;
}

function asGroup(value: Json, label: string): JsonObject {
  if (!isObject(value) || isToken(value)) throw new Error(`tokens.json: ${label} is not a group`);
  return value;
}

function asToken(value: Json, label: string): JsonObject {
  if (!isToken(value)) throw new Error(`tokens.json: ${label} is not a token`);
  return value;
}

function children(node: JsonObject): Array<[string, Json]> {
  return Object.entries(node).filter(([key]) => !key.startsWith("$"));
}

function resolve(root: JsonObject, node: JsonObject, seen = new Set<string>()): Resolved {
  const raw = node.$value;
  const alias = typeof raw === "string" ? ALIAS.exec(raw)?.[1] : undefined;
  if (alias === undefined) return { type: String(node.$type), value: raw ?? null };
  if (seen.has(alias)) throw new Error(`tokens.json: alias cycle at {${alias}}`);
  seen.add(alias);
  const path = alias.split(".");
  const target = at(root, path);
  if (!isToken(target)) throw new Error(`tokens.json: alias {${alias}} does not point to a token`);
  return resolve(root, target, seen);
}

function cssValue(root: JsonObject, node: JsonObject): string {
  const { type, value } = resolve(root, node);
  if (type === "fontFamily" && Array.isArray(value)) {
    return value.map((family) => (String(family).includes(" ") ? `"${family}"` : String(family))).join(", ");
  }
  if (typeof value === "string" || typeof value === "number") return String(value);
  throw new Error(`tokens.json: cannot write ${type} value ${JSON.stringify(value)} as CSS`);
}

if (import.meta.main) {
  const { css, theme } = buildTokens();
  const targets = [
    [new URL("../bindings/css/tokens.css", import.meta.url), css],
    [new URL("../bindings/tailwind/theme.css", import.meta.url), theme],
  ] as const;
  for (const [url, content] of targets) {
    const file = fileURLToPath(url);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }
}
