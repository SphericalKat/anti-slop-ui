import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { initProject, type InitMode, type InitStack } from "../src/init.ts";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const cli = join(repoRoot, "src/cli.ts");
const source = (path: string) => join(repoRoot, path);
const readText = (path: string) => readFileSync(path, "utf8");
const sameFile = (actual: string, expected: string) => expect(readFileSync(actual).equals(readFileSync(expected))).toBe(true);
const agentsFor = (mode: InitMode, stack: InitStack) =>
  readText(source("AGENTS.ui.md")).replaceAll("{{MODE}}", mode).replaceAll("{{STACK}}", stack);

function withTarget(run: (target: string) => Promise<void> | void) {
  return async () => {
    const target = mkdtempSync(join(tmpdir(), "anti-slop-ui-"));
    try {
      await run(target);
    } finally {
      rmSync(target, { recursive: true, force: true });
    }
  };
}

describe("init", () => {
  test(
    "css stack copies the kit, docs, and linter and prints setup steps",
    withTarget(async (target) => {
      writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: {} }));
      const { log } = await initProject(target, { stack: "css", mode: "landing", force: false });

      for (const [dest, expected] of [
        ["anti-slop/tokens.css", "bindings/css/tokens.css"],
        ["anti-slop/primitives.css", "bindings/css/primitives.css"],
        ["anti-slop/landing.css", "bindings/css/landing.css"],
        ["anti-slop/select.js", "bindings/css/select.js"],
        ["anti-slop/THIRD_PARTY.md", "bindings/css/THIRD_PARTY.md"],
        ["anti-slop/DESIGN.md", "DESIGN.md"],
      ] as const) {
        sameFile(join(target, dest), source(expected));
      }
      for (const name of readdirSync(source("bindings/css/fonts"))) {
        sameFile(join(target, "anti-slop/fonts", name), source(`bindings/css/fonts/${name}`));
      }
      expect(existsSync(join(target, "anti-slop/app.css"))).toBe(false);

      const agents = readText(join(target, "AGENTS.ui.md"));
      expect(agents).toBe(agentsFor("landing", "css"));
      expect(agents).not.toContain("{{");
      expect(existsSync(join(target, "anti-slop/anti-slop.mjs"))).toBe(true);

      const pkg = JSON.parse(readText(join(target, "package.json"))) as { scripts: Record<string, string> };
      expect(pkg.scripts["lint:ui"]).toBe("node anti-slop/anti-slop.mjs check .");
      expect(log).toContain('added   package.json script "lint:ui": "node anti-slop/anti-slop.mjs check ."');
      expect(log).toContain("wrote   anti-slop/landing.css");
      expect(log).toContain("wrote   anti-slop/fonts/OFL.txt");

      const text = log.join("\n");
      expect(text).toContain("anti-slop/tokens.css");
      expect(text).toContain("anti-slop/primitives.css");
      expect(text).toContain("anti-slop/landing.css");
      expect(text).toContain("anti-slop/select.js");
      expect(text).toContain('<html data-ui-mode="landing" data-color-scheme="light" data-accent="teal">');
    }),
  );

  test(
    "tailwind stack copies the theme and writes a local tailwind entry",
    withTarget(async (target) => {
      writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: {} }));
      const { log } = await initProject(target, { stack: "tailwind", mode: "app", force: false });

      for (const [dest, expected] of [
        ["anti-slop/tokens.css", "bindings/css/tokens.css"],
        ["anti-slop/primitives.css", "bindings/css/primitives.css"],
        ["anti-slop/app.css", "bindings/css/app.css"],
        ["anti-slop/theme.css", "bindings/tailwind/theme.css"],
        ["anti-slop/THIRD_PARTY.md", "bindings/css/THIRD_PARTY.md"],
        ["anti-slop/DESIGN.md", "DESIGN.md"],
      ] as const) {
        sameFile(join(target, dest), source(expected));
      }
      for (const name of readdirSync(source("bindings/css/fonts"))) {
        sameFile(join(target, "anti-slop/fonts", name), source(`bindings/css/fonts/${name}`));
      }
      expect(readText(join(target, "anti-slop/tailwind.css"))).toBe(
        '@import "tailwindcss";\n@import "./tokens.css";\n@import "./primitives.css";\n@import "./theme.css";\n',
      );
      expect(existsSync(join(target, "anti-slop/select.js"))).toBe(false);
      expect(existsSync(join(target, "anti-slop/index.css"))).toBe(false);
      expect(existsSync(join(target, "anti-slop/anti-slop.mjs"))).toBe(true);

      const agents = readText(join(target, "AGENTS.ui.md"));
      expect(agents).toBe(agentsFor("app", "tailwind"));
      expect(agents).not.toContain("{{");

      const pkg = JSON.parse(readText(join(target, "package.json"))) as { scripts: Record<string, string> };
      expect(pkg.scripts["lint:ui"]).toBe("node anti-slop/anti-slop.mjs check .");

      const text = log.join("\n");
      expect(log).toContain("wrote   anti-slop/tailwind.css");
      expect(log).toContain("wrote   anti-slop/theme.css");
      expect(text).toContain("tailwindcss@4");
      expect(text).toContain('@import "../anti-slop/tailwind.css";');
      expect(text).toContain('@import "../anti-slop/app.css";');
      expect(text).toContain('<html data-ui-mode="app" data-color-scheme="light" data-accent="teal">');
    }),
  );

  const frameworks: { stack: InitStack; commands: string[] }[] = [
    {
      stack: "react",
      commands: [
        `npx shadcn@4.24.1 add ${join(repoRoot, "registry/r/anti-slop.json")}`,
        `"@anti-slop-ui/css": "file:${join(repoRoot, "bindings/css")}",`,
        `"@anti-slop-ui/react": "file:${join(repoRoot, "bindings/react")}"`,
        '"overrides": {',
        "bun install",
        'import "@anti-slop-ui/react/styles.css";',
        'resolve.dedupe: ["react", "react-dom"]',
      ],
    },
    {
      stack: "vue",
      commands: [
        `"@anti-slop-ui/css": "file:${join(repoRoot, "bindings/css")}",`,
        `"@anti-slop-ui/vue": "file:${join(repoRoot, "bindings/vue")}"`,
        "bun install",
        'import "@anti-slop-ui/vue/styles.css";',
        'resolve.dedupe: ["vue"]',
      ],
    },
    {
      stack: "svelte",
      commands: [
        `"@anti-slop-ui/css": "file:${join(repoRoot, "bindings/css")}",`,
        `"@anti-slop-ui/svelte": "file:${join(repoRoot, "bindings/svelte")}"`,
        "bun install",
        'import "@anti-slop-ui/svelte/styles.css";',
        'resolve.dedupe: ["svelte"]',
      ],
    },
  ];

  for (const { stack, commands } of frameworks) {
    test(
      `${stack} stack copies docs and linter and prints the install commands`,
      withTarget(async (target) => {
        writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: {} }));
        const { log } = await initProject(target, { stack, mode: "app", force: false });

        sameFile(join(target, "anti-slop/DESIGN.md"), source("DESIGN.md"));
        const agents = readText(join(target, "AGENTS.ui.md"));
        expect(agents).toBe(agentsFor("app", stack));
        expect(agents).not.toContain("{{");
        expect(existsSync(join(target, "anti-slop/anti-slop.mjs"))).toBe(true);
        expect(existsSync(join(target, "anti-slop/tokens.css"))).toBe(false);
        expect(existsSync(join(target, "anti-slop/tailwind.css"))).toBe(false);
        expect(existsSync(join(target, "anti-slop/fonts"))).toBe(false);

        const pkg = JSON.parse(readText(join(target, "package.json"))) as { scripts: Record<string, string> };
        expect(pkg.scripts["lint:ui"]).toBe("node anti-slop/anti-slop.mjs check .");
        expect(log).toContain('added   package.json script "lint:ui": "node anti-slop/anti-slop.mjs check ."');

        const text = log.join("\n");
        for (const command of commands) expect(text).toContain(command);
        expect(text).toContain(`"@anti-slop-ui/css": "file:${join(repoRoot, "bindings/css")}"`);
        expect(text).not.toContain("bun add @anti-slop-ui");
        expect(text).not.toContain("npm packages");
        expect(text).toContain('<html data-ui-mode="app" data-color-scheme="light" data-accent="teal">');
      }),
    );
  }

  test(
    "init skips existing files and the lint script until --force is set",
    withTarget(async (target) => {
      writeFileSync(join(target, "package.json"), JSON.stringify({ scripts: { "lint:ui": "custom" } }));
      mkdirSync(join(target, "anti-slop/fonts"), { recursive: true });
      writeFileSync(join(target, "anti-slop/tokens.css"), "custom tokens");
      writeFileSync(join(target, "anti-slop/fonts/OFL.txt"), "custom font notice");
      writeFileSync(join(target, "AGENTS.ui.md"), "custom agents");

      const first = await initProject(target, { stack: "css", mode: "app", force: false });
      expect(readText(join(target, "anti-slop/tokens.css"))).toBe("custom tokens");
      expect(readText(join(target, "anti-slop/fonts/OFL.txt"))).toBe("custom font notice");
      expect(readText(join(target, "AGENTS.ui.md"))).toBe("custom agents");
      sameFile(join(target, "anti-slop/primitives.css"), source("bindings/css/primitives.css"));
      expect(first.log).toContain("skipped anti-slop/tokens.css (exists; use --force to overwrite)");
      expect(first.log).toContain("skipped anti-slop/fonts/OFL.txt (exists; use --force to overwrite)");
      expect(first.log).toContain("skipped AGENTS.ui.md (exists; use --force to overwrite)");
      expect(first.log).toContain('skipped package.json script "lint:ui" (already set to "custom"; use --force)');
      expect((JSON.parse(readText(join(target, "package.json"))) as { scripts: Record<string, string> }).scripts["lint:ui"]).toBe("custom");

      const second = await initProject(target, { stack: "css", mode: "app", force: true });
      sameFile(join(target, "anti-slop/tokens.css"), source("bindings/css/tokens.css"));
      sameFile(join(target, "anti-slop/fonts/OFL.txt"), source("bindings/css/fonts/OFL.txt"));
      expect(readText(join(target, "AGENTS.ui.md"))).toBe(agentsFor("app", "css"));
      expect(second.log).toContain("wrote   anti-slop/tokens.css");
      expect(second.log).toContain('added   package.json script "lint:ui": "node anti-slop/anti-slop.mjs check ."');
      expect((JSON.parse(readText(join(target, "package.json"))) as { scripts: Record<string, string> }).scripts["lint:ui"]).toBe(
        "node anti-slop/anti-slop.mjs check .",
      );

      const third = await initProject(target, { stack: "css", mode: "app", force: true });
      expect(third.log).toContain('kept    package.json script "lint:ui"');
    }),
  );

  test(
    "cli validates --stack, defaults to css, and runs the tailwind stack",
    withTarget(async (target) => {
      const bad = Bun.spawnSync([process.execPath, cli, "init", target, "--stack", "angular"], {
        cwd: repoRoot,
        stdout: "pipe",
        stderr: "pipe",
      });
      expect(bad.exitCode).toBe(2);
      expect(bad.stderr.toString()).toContain("--stack must be css, tailwind, react, vue, or svelte");
      expect(readdirSync(target)).toEqual([]);

      const help = Bun.spawnSync([process.execPath, cli, "init", "--help"], { cwd: repoRoot, stdout: "pipe", stderr: "pipe" });
      expect(help.exitCode).toBe(0);
      expect(help.stdout.toString()).toContain("--stack css|tailwind|react|vue|svelte");

      const cssTarget = join(target, "css-app");
      const ok = Bun.spawnSync([process.execPath, cli, "init", cssTarget, "--mode", "app"], {
        cwd: repoRoot,
        stdout: "pipe",
        stderr: "pipe",
      });
      expect(ok.exitCode).toBe(0);
      expect(ok.stdout.toString()).toContain("wrote   anti-slop/tokens.css");
      sameFile(join(cssTarget, "anti-slop/tokens.css"), source("bindings/css/tokens.css"));
      expect(existsSync(join(cssTarget, "anti-slop/select.js"))).toBe(true);
      expect(existsSync(join(cssTarget, "anti-slop/tailwind.css"))).toBe(false);

      const tailwindTarget = join(target, "tailwind-app");
      const tw = Bun.spawnSync([process.execPath, cli, "init", tailwindTarget, "--stack", "tailwind"], {
        cwd: repoRoot,
        stdout: "pipe",
        stderr: "pipe",
      });
      expect(tw.exitCode).toBe(0);
      expect(readText(join(tailwindTarget, "anti-slop/tailwind.css"))).toBe(
        '@import "tailwindcss";\n@import "./tokens.css";\n@import "./primitives.css";\n@import "./theme.css";\n',
      );
    }),
  );
});
