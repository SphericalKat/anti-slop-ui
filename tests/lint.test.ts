import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
  test("examples/ and bindings/css have zero findings", () => {
    const { findings, filesScanned } = lintPaths([`${root}examples`, `${root}bindings/css`]);
    expect(findings).toEqual([]);
    expect(filesScanned).toBeGreaterThanOrEqual(6);
  });

  test("raw colors are allowed only in a file named tokens.css", () => {
    const tokens = readFileSync(`${root}bindings/css/tokens.css`, "utf8");
    expect(lintSource("tokens.css", tokens)).toEqual([]);
    expect(lintSource("theme.css", tokens).filter((f) => f.rule === "V2-raw-colors").length).toBeGreaterThan(40);
  });

  test("dates and times are not step counters", () => {
    expect(lintSource("dates.html", "<p>05 Apr</p><time>09:30</time>")).toEqual([]);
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
