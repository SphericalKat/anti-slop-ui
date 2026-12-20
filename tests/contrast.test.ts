import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { contrastRatio, composite, parseColor, type Rgba } from "../src/contrast.ts";

const css = readFileSync(new URL("../bindings/css/tokens.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const accents = ["teal", "green", "plum", "vermilion", "graphite"] as const;
const surfaces = ["--bg", "--surface", "--surface-subtle", "--well", "--surface-menu"] as const;
const states = ["info", "success", "warning", "danger"] as const;

function declarations(selector: RegExp): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of css.matchAll(new RegExp(`${selector.source}\\s*\\{([^}]*)\\}`, "g"))) {
    for (const [, name, value] of match[1]!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) map.set(name!, value!.trim());
  }
  return map;
}

function tokensFor(scheme: "light" | "dark", accent: (typeof accents)[number]): Map<string, Rgba> {
  const values = scheme === "light"
    ? declarations(/:root,\s*\[data-color-scheme="light"\]/)
    : declarations(/\[data-color-scheme="dark"\]/);
  const accentBlock = scheme === "light"
    ? declarations(new RegExp(`(?:^|\\n)\\s*\\[data-accent="${accent}"\\]`))
    : declarations(new RegExp(`(?:^|\\n)\\s*\\[data-color-scheme="dark"\\]\\[data-accent="${accent}"\\]`));
  for (const [name, value] of accentBlock) values.set(name, value);
  if (scheme === "dark" && accent === "teal") {
    const fallback = declarations(/(?:^|\n)\s*\[data-color-scheme="dark"\]:not\(\[data-accent\]\),\s*\[data-color-scheme="dark"\]\[data-accent="teal"\]/);
    for (const [name, value] of fallback) values.set(name, value);
  }
  const resolved = new Map<string, Rgba>();
  const resolve = (name: string, seen = new Set<string>()): Rgba | null => {
    if (resolved.has(name)) return resolved.get(name)!;
    if (seen.has(name)) return null;
    seen.add(name);
    const value = values.get(name);
    if (!value) return null;
    const direct = parseColor(value);
    if (direct) {
      resolved.set(name, direct);
      return direct;
    }
    const reference = /var\(\s*(--[\w-]+)\s*\)/.exec(value)?.[1];
    if (!reference) return null;
    const color = resolve(reference, seen);
    if (color) resolved.set(name, color);
    return color;
  };
  for (const name of values.keys()) {
    const color = resolve(name);
    if (color) resolved.set(name, color);
  }
  return resolved;
}

function required(tokens: Map<string, Rgba>, name: string): Rgba {
  const value = tokens.get(name);
  if (!value) throw new Error(`missing color token ${name}`);
  return value;
}

function composited(tokens: Map<string, Rgba>, foreground: string, background: string): Rgba {
  return composite(required(tokens, foreground), required(tokens, background));
}

for (const scheme of ["light", "dark"] as const) {
  for (const accent of accents) {
    describe(`${scheme} ${accent}`, () => {
      const tokens = tokensFor(scheme, accent);

      test.each(surfaces)("ink on %s >= 7:1", (surface) => {
        expect(contrastRatio(required(tokens, "--ink"), required(tokens, surface))).toBeGreaterThanOrEqual(7);
      });

      test.each(surfaces)("muted and faint on %s >= 4.5:1", (surface) => {
        expect(contrastRatio(required(tokens, "--ink-muted"), required(tokens, surface))).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(required(tokens, "--ink-faint"), required(tokens, surface))).toBeGreaterThanOrEqual(4.5);
      });

      test.each(surfaces)("base and muted icons on %s >= 3:1", (surface) => {
        expect(contrastRatio(required(tokens, "--icon-base"), required(tokens, surface))).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(required(tokens, "--icon-muted"), required(tokens, surface))).toBeGreaterThanOrEqual(3);
      });

      test.each(["--bg", "--surface"] as const)("ink on composited accent selection over %s >= 7:1", (surface) => {
        expect(contrastRatio(required(tokens, "--ink"), composited(tokens, "--accent-selected", surface))).toBeGreaterThanOrEqual(7);
      });

      test("white on accent >= 4.5:1", () => {
        expect(contrastRatio({ r: 255, g: 255, b: 255, a: 1 }, required(tokens, "--accent"))).toBeGreaterThanOrEqual(4.5);
      });

      test("accent text and focus meet their role thresholds", () => {
        for (const surface of surfaces.slice(0, 3)) {
          expect(contrastRatio(required(tokens, "--accent-text"), required(tokens, surface))).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(required(tokens, "--focus"), required(tokens, surface))).toBeGreaterThanOrEqual(3);
        }
      });

      test.each(states)("%s foreground meets 4.5:1 on all state surfaces", (state) => {
        const foreground = `--state-${state}-fg`;
        const background = `--state-${state}-bg`;
        for (const surface of [...surfaces, background]) {
          expect(contrastRatio(required(tokens, foreground), required(tokens, surface))).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
}

test("light and dark accents define the same color roles", () => {
  const keys = ["--bg", "--accent", "--accent-ring", "--accent-text", "--accent-selected", "--focus"];
  for (const accent of accents) {
    const light = tokensFor("light", accent);
    const dark = tokensFor("dark", accent);
    expect(keys.filter((key) => !light.has(key) || !dark.has(key))).toEqual([]);
  }
});

test("contrast math matches WCAG reference values", () => {
  expect(contrastRatio(parseColor("#000")!, parseColor("#fff")!)).toBeCloseTo(21, 5);
  expect(contrastRatio(parseColor("rgb(118 118 118)")!, parseColor("#fff")!)).toBeCloseTo(4.54, 2);
  expect(contrastRatio(parseColor("color(srgb 0 0 0 / 1)")!, parseColor("#fff")!)).toBeCloseTo(21, 5);
  expect(contrastRatio(parseColor("#fff")!, parseColor("#fff")!)).toBe(1);
});
