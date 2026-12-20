import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lintDom } from "../src/lint-dom.ts";
import { lintPaths, lintSource, RULES, type RuleId } from "../src/lint-static.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const slopDir = `${root}tests/fixtures/slop/`;
const slopFixtures = readdirSync(slopDir).sort();

/** Reads `expect:RULE-ID` markers; each marks a line that must produce that finding. */
function expectedFindings(source: string): string[] {
  return source.split("\n").flatMap((line, i) => {
    const marker = /expect:([\w\s-]+?)\s*(?:-->|\*\/)/.exec(line)?.[1];
    return marker ? marker.trim().split(/\s+/).map((rule) => `${i + 1} ${rule}`) : [];
  });
}

describe("static gate on planted slop", () => {
  test.each(slopFixtures)("%s: findings match the expect markers line for line", (name) => {
    const source = readFileSync(slopDir + name, "utf8");
    const actual = lintSource(name, source).map((f) => `${f.line} ${f.rule}`);
    expect(actual.sort()).toEqual(expectedFindings(source).sort());
  });

  test("every static rule is planted in at least one fixture", () => {
    const planted = new Set(
      slopFixtures.flatMap((name) => expectedFindings(readFileSync(slopDir + name, "utf8")).map((e) => e.split(" ")[1])),
    );
    const staticRules = (Object.keys(RULES) as RuleId[]).filter((rule) => !rule.startsWith("D"));
    expect(staticRules.filter((rule) => !planted.has(rule))).toEqual([]);
  });
});

describe("static gate on clean sources", () => {
  test("examples/ and bindings/ have zero findings", () => {
    const { findings, filesScanned } = lintPaths([`${root}examples`, `${root}bindings`]);
    expect(findings).toEqual([]);
    expect(filesScanned).toBeGreaterThanOrEqual(10);
  });

  test("raw colors are allowed only in a file named tokens.css", () => {
    const tokens = readFileSync(`${root}bindings/css/tokens.css`, "utf8");
    expect(lintSource("tokens.css", tokens)).toEqual([]);
    expect(lintSource("theme.css", tokens).filter((f) => f.rule === "V2-raw-colors").length).toBeGreaterThan(40);
  });

  test("token declarations pass only in bindings/tailwind/theme.css", () => {
    const declarations = "@theme inline {\n  --elevation-floating: var(--elevation-floating);\n  --text-shadow-primary: var(--text-shadow-primary);\n}\n";
    expect(lintSource("bindings/tailwind/theme.css", declarations)).toEqual([]);
    expect(lintSource("other/theme.css", declarations).map((f) => f.rule)).toEqual(["V4-shadows-glows", "V4-shadows-glows"]);
    const raw = ":root {\n  --color-surface: #ffffff;\n}\n";
    expect(lintSource("bindings/tailwind/theme.css", raw).map((f) => f.rule)).toContain("V2-raw-colors");
  });

  test("dates and times are not step counters", () => {
    expect(lintSource("dates.html", "<p>05 Apr</p><time>09:30</time>")).toEqual([]);
  });
});

describe("Tailwind theme utilities", () => {
  const theme = readFileSync(`${root}bindings/tailwind/theme.css`, "utf8");
  const themeNames = (prefix: string) =>
    [...theme.matchAll(new RegExp(`--${prefix}-([\\w-]+):`, "g"))].map((m) => m[1]!);
  const classAttr = (utility: string) => `<div class="${utility}">Invoice list</div>`;

  test("accepts every utility generated from the theme", () => {
    const colors = themeNames("color");
    const shadows = themeNames("shadow");
    const textShadows = themeNames("text-shadow");
    const radii = themeNames("radius");
    const textSizes = themeNames("text").filter((name) => !name.startsWith("shadow-") && !name.endsWith("--line-height"));
    const leadings = themeNames("leading");
    const fonts = themeNames("font").filter((name) => !name.startsWith("weight-"));
    const weights = themeNames("font-weight");
    const trackings = themeNames("tracking");
    const easings = themeNames("ease");
    const utilities = [
      ...colors.flatMap((name) => [`bg-${name}`, `text-${name}`, `border-${name}`, `ring-${name}`]),
      ...shadows.map((name) => `shadow-${name}`),
      ...textShadows.map((name) => `text-shadow-${name}`),
      ...radii.map((name) => `rounded-${name}`),
      ...textSizes.map((name) => `text-${name}`),
      ...leadings.map((name) => `leading-${name}`),
      ...fonts.map((name) => `font-${name}`),
      ...weights.map((name) => `font-${name}`),
      ...trackings.map((name) => `tracking-${name}`),
      ...easings.map((name) => `ease-${name}`),
    ];
    expect(colors.length).toBeGreaterThan(0);
    expect(shadows.length).toBeGreaterThan(0);
    expect(radii).toContain("xl");
    expect(utilities.length).toBeGreaterThan(100);
    for (const utility of utilities) {
      expect(lintSource("page.html", classAttr(utility))).toEqual([]);
    }
  });

  test.each([
    "hover:bg-surface",
    "dark:text-ink-muted",
    "data-[state=open]:bg-surface",
    "focus-visible:ring-focus",
    "disabled:opacity-50",
    "bg-accent/20",
    "hover:bg-accent/20",
    "hover:shadow-floating",
    "dark:text-shadow-primary",
    "rounded-xl",
    "rounded-dialog",
    "rounded-[8px]",
    "text-base",
    "font-label",
    "tracking-control",
    "ease-out",
  ])("accepts %s", (utility) => {
    expect(lintSource("page.html", classAttr(utility))).toEqual([]);
  });

  test.each([
    ["bg-blue-500", "V2-raw-colors"],
    ["hover:bg-blue-500", "V2-raw-colors"],
    ["text-white", "V2-raw-colors"],
    ["border-red-300/50", "V2-raw-colors"],
    ["bg-[#fff]", "V2-raw-colors"],
    ["text-[rgb(0,0,0)]", "V2-raw-colors"],
    ["bg-gradient-to-r", "V1-gradients"],
    ["from-blue-500", "V1-gradients"],
    ["bg-clip-text", "V1-gradients"],
    ["backdrop-blur-md", "V3-glass-blur"],
    ["blur-lg", "V3-glass-blur"],
    ["shadow-sm", "V4-shadows-glows"],
    ["shadow-md", "V4-shadows-glows"],
    ["shadow-lg", "V4-shadows-glows"],
    ["shadow-inner", "V4-shadows-glows"],
    ["shadow-2xl", "V4-shadows-glows"],
    ["shadow-[0_0_2px_red]", "V4-shadows-glows"],
    ["drop-shadow-md", "V4-shadows-glows"],
    ["drop-shadow-[0_0_2px_red]", "V4-shadows-glows"],
    ["shadow-card", "V4-shadows-glows"],
    ["dark:shadow-card", "V4-shadows-glows"],
    ["text-shadow-lg", "V4-shadows-glows"],
    ["text-shadow-glow", "V4-shadows-glows"],
    ["rounded-2xl", "V5-oversized-radius"],
    ["rounded-3xl", "V5-oversized-radius"],
    ["rounded-4xl", "V5-oversized-radius"],
    ["rounded-full", "V5-oversized-radius"],
    ["rounded-[10px]", "V5-oversized-radius"],
    ["rounded-[12px]", "V5-oversized-radius"],
  ] as const)("rejects %s with %s", (utility, rule) => {
    const findings = lintSource("page.html", classAttr(utility));
    expect(findings.map((f) => f.rule)).toContain(rule);
  });
});

describe("check command", () => {
  const run = (...args: string[]) => Bun.spawnSync(["bun", "src/cli.ts", "check", ...args], { cwd: root });

  test("exits 0 on the examples", () => {
    const result = run("examples/");
    expect(result.exitCode).toBe(0);
  });

  test("exits 1 and prints file:line:column, rule, and fix on slop", () => {
    const result = run("tests/fixtures/slop/V1-gradients.html");
    expect(result.exitCode).toBe(1);
    const out = result.stdout.toString();
    expect(out).toMatch(/^tests\/fixtures\/slop\/V1-gradients\.html:\d+:\d+ {2}V1-gradients {2}/m);
    expect(out).toContain(`fix: ${RULES["V1-gradients"].fix}`);
  });
});

const chromiumReady = await (async () => {
  try {
    const { chromium } = await import("playwright");
    return existsSync(chromium.executablePath());
  } catch {
    return false;
  }
})();

describe.skipIf(!chromiumReady)("rendered DOM gate", () => {
  test.each([
    ["examples/app.html", "light"],
    ["examples/app.html", "dark"],
    ["examples/landing.html", "light"],
    ["examples/landing.html", "dark"],
  ] as const)("%s passes in the %s scheme", async (file, scheme) => {
    expect(await lintDom(`${root}${file}`, { scheme })).toEqual([]);
  }, 30_000);

  test.each(["light", "dark"] as const)("accepts Tailwind shadow composition in the %s scheme", async (scheme) => {
    expect(await lintDom(`${root}tests/fixtures/dom/tailwind.html`, { scheme })).toEqual([]);
  }, 30_000);

  test("trusts kit tokens in a bundled stylesheet and rejects an overridden value", async () => {
    const dir = mkdtempSync(join(tmpdir(), "anti-slop-dom-"));
    try {
      const tokens = readFileSync(`${root}bindings/css/tokens.css`, "utf8");
      writeFileSync(join(dir, "bundle.css"), `${tokens}\n:root { --elevation-floating: 0px 0px 24px 0px rgba(255, 0, 0, 0.5); }\n`);
      writeFileSync(
        join(dir, "page.html"),
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bundle</title><link rel="stylesheet" href="bundle.css"><style>.card { box-shadow: var(--elevation-floating); }</style></head><body><main><h1>Bundled tokens</h1><p class="card">A bundled token file is trusted.</p></main></body></html>`,
      );
      const overridden = await lintDom(join(dir, "page.html"), { scheme: "light" });
      expect(overridden.filter((f) => f.rule === "V4-shadows-glows").map((f) => f.match)).toEqual(["--elevation-floating"]);
      writeFileSync(join(dir, "bundle.css"), tokens);
      const clean = await lintDom(join(dir, "page.html"), { scheme: "light" });
      expect(clean.filter((f) => f.rule === "V4-shadows-glows")).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);

  test("uses the explicit mode for the type scale", async () => {
    const findings = await lintDom(`${root}examples/landing.html`, { mode: "app", scheme: "light" });
    expect(findings.some((finding) => finding.rule === "D8-type-scale")).toBe(true);
  }, 30_000);

  test("planted DOM slop triggers every structural, style, copy, and contrast rule", async () => {
    const findings = await lintDom(`${root}tests/fixtures/dom/slop.html`);
    const rules = new Set(findings.map((f) => f.rule));
    const expected: RuleId[] = [
      "D1-single-h1", "D2-start-aligned", "D3-section-bands", "D4-primary-ctas", "D5-contrast",
      "V1-gradients", "V3-glass-blur", "V4-shadows-glows", "V5-oversized-radius",
       "C1-hype-copy", "C2-stock-frames", "C4-exclamations", "C6-step-numbers", "V7-emoji",
       "D6-mono-decoration", "D7-stat-cards", "D8-type-scale", "D9-letter-avatars",
    ];
    expect(expected.filter((rule) => !rules.has(rule))).toEqual([]);
  }, 30_000);
});
