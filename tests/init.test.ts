import { describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { initProject } from "../src/init.ts";

describe("init", () => {
  test("copies the selected kit and wires the lint script", async () => {
    const target = mkdtempSync(join(tmpdir(), "anti-slop-ui-"));
    try {
      writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: {} }));
      await initProject(target, { mode: "landing", force: false });
      for (const file of [
        "anti-slop/tokens.css",
        "anti-slop/primitives.css",
        "anti-slop/landing.css",
        "anti-slop/select.js",
        "anti-slop/THIRD_PARTY.md",
        "anti-slop/fonts/OFL.txt",
        "anti-slop/fonts/ibm-plex-sans-latin-wght-normal.woff2",
        "anti-slop/fonts/ibm-plex-mono-latin-400-normal.woff2",
        "anti-slop/anti-slop.mjs",
        "AGENTS.ui.md",
      ]) {
        expect(existsSync(join(target, file))).toBe(true);
      }
      const packageJson = JSON.parse(readFileSync(join(target, "package.json"), "utf8")) as { scripts: Record<string, string> };
      expect(packageJson.scripts["lint:ui"]).toBe("node anti-slop/anti-slop.mjs check .");
    } finally {
      rmSync(target, { recursive: true, force: true });
    }
  });
});
