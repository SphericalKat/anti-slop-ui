// init: copies kit files, docs, agent rules, and a bundled linter into a project.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type InitMode = "app" | "landing";
export type InitStack = "css" | "tailwind" | "react" | "vue" | "svelte";
export type InitOptions = { mode: InitMode; stack?: InitStack; force: boolean };

const LINT_SCRIPT = "node anti-slop/anti-slop.mjs check .";

type InitItem = { dest: string; from: string; label: string } | { dest: string; content: string };

export async function initProject(targetDir: string, options: InitOptions): Promise<{ log: string[] }> {
  const stack = options.stack ?? "css";
  const repoRoot = fileURLToPath(new URL("../", import.meta.url));
  const cssDir = join(repoRoot, "bindings/css");
  const tailwindDir = join(repoRoot, "bindings/tailwind");
  if ((stack === "css" || stack === "tailwind") && !existsSync(join(cssDir, "tokens.css"))) {
    throw new Error("init must run from the anti-slop-ui repository (bindings/css/ not found)");
  }
  for (const name of ["DESIGN.md", "AGENTS.ui.md"]) {
    if (!existsSync(join(repoRoot, name))) {
      throw new Error(`init must run from the anti-slop-ui repository (${name} not found)`);
    }
  }

  const items: InitItem[] = [];
  const copy = (dest: string, from: string, label: string) => items.push({ dest, from, label });
  const write = (dest: string, content: string) => items.push({ dest, content });

  if (stack === "css" || stack === "tailwind") {
    for (const name of ["tokens.css", "primitives.css", `${options.mode}.css`]) {
      copy(`anti-slop/${name}`, join(cssDir, name), `bindings/css/${name}`);
    }
    if (stack === "css") copy("anti-slop/select.js", join(cssDir, "select.js"), "bindings/css/select.js");
    const fontsDir = join(cssDir, "fonts");
    if (!existsSync(fontsDir)) throw new Error("init: missing source directory bindings/css/fonts");
    for (const name of readdirSync(fontsDir).sort()) {
      copy(`anti-slop/fonts/${name}`, join(fontsDir, name), `bindings/css/fonts/${name}`);
    }
    copy("anti-slop/THIRD_PARTY.md", join(cssDir, "THIRD_PARTY.md"), "bindings/css/THIRD_PARTY.md");
    if (stack === "tailwind") {
      copy("anti-slop/theme.css", join(tailwindDir, "theme.css"), "bindings/tailwind/theme.css");
      write(
        "anti-slop/tailwind.css",
        [
          '@import "tailwindcss";',
          '@import "./tokens.css";',
          '@import "./primitives.css";',
          '@import "./theme.css";',
          "",
        ].join("\n"),
      );
    }
  }
  copy("anti-slop/DESIGN.md", join(repoRoot, "DESIGN.md"), "DESIGN.md");
  write("anti-slop/anti-slop.mjs", await bundleLinter());
  write(
    "AGENTS.ui.md",
    readFileSync(join(repoRoot, "AGENTS.ui.md"), "utf8").replaceAll("{{MODE}}", options.mode).replaceAll("{{STACK}}", stack),
  );

  for (const item of items) {
    if ("from" in item && !existsSync(item.from)) throw new Error(`init: missing source file ${item.label}`);
  }

  const log: string[] = [];
  for (const item of items) {
    const path = join(targetDir, item.dest);
    if (existsSync(path) && !options.force) {
      log.push(`skipped ${item.dest} (exists; use --force to overwrite)`);
      continue;
    }
    mkdirSync(dirname(path), { recursive: true });
    if ("from" in item) copyFileSync(item.from, path);
    else writeFileSync(path, item.content);
    log.push(`wrote   ${item.dest}`);
  }
  log.push(wireLintScript(targetDir, options.force));
  log.push("", "Next steps:", ...nextSteps(stack, options.mode, repoRoot));
  return { log };
}

function nextSteps(stack: InitStack, mode: InitMode, repoRoot: string): string[] {
  const attributes = `Set <html data-ui-mode="${mode}" data-color-scheme="light" data-accent="teal">.`;
  const agentRule = "Add this line to your AGENTS.md or CLAUDE.md: Follow AGENTS.ui.md for all UI work.";
  switch (stack) {
    case "css":
      return [
        `  1. Link anti-slop/tokens.css, anti-slop/primitives.css, and anti-slop/${mode}.css, and load anti-slop/select.js after your markup.`,
        `  2. ${attributes}`,
        `  3. ${agentRule}`,
      ];
    case "tailwind":
      return [
        "  1. Install Tailwind CSS v4: bun add -D tailwindcss@4",
        '  2. Add @import "../anti-slop/tailwind.css"; to src/style.css.',
        `  3. Add @import "../anti-slop/${mode}.css"; to src/style.css after tailwind.css.`,
        "     For a root-level CSS entry, use ./anti-slop/ instead of ../anti-slop/.",
        `  4. ${attributes}`,
        `  5. ${agentRule}`,
      ];
    default: {
      const framework = stack;
      const cssPath = join(repoRoot, "bindings/css");
      const frameworkPath = join(repoRoot, `bindings/${framework}`);
      const dedupe = framework === "react" ? '"react", "react-dom"' : `"${framework}"`;
      const routes =
        framework === "react"
          ? [
              "  Install one of these routes:",
              "  a. shadcn registry:",
              `     npx shadcn@4.24.1 add ${join(repoRoot, "registry/r/anti-slop.json")}`,
              "  b. Local package path:",
            ]
          : ["  Local package path:"];
      return [
        ...routes,
        "     Add to package.json:",
        '       "dependencies": {',
        `         "@anti-slop-ui/css": "file:${cssPath}",`,
        `         "@anti-slop-ui/${framework}": "file:${frameworkPath}"`,
        "       },",
        '       "overrides": {',
        `         "@anti-slop-ui/css": "file:${cssPath}"`,
        "       }",
        "     Run: bun install",
        `     Add to your app entry: import "@anti-slop-ui/${framework}/styles.css";`,
        `     For local Vite links, also set resolve.dedupe: [${dedupe}].`,
        `  ${attributes}`,
        `  ${agentRule}`,
      ];
    }
  }
}

async function bundleLinter(): Promise<string> {
  if (typeof Bun === "undefined") throw new Error("init needs Bun to bundle the linter");
  const result = await Bun.build({
    entrypoints: [fileURLToPath(new URL("./cli.ts", import.meta.url))],
    target: "node",
    format: "esm",
    external: ["playwright"],
  });
  const output = result.outputs[0];
  if (!result.success || !output) throw new Error(`bundling the linter failed: ${result.logs.join("\n")}`);
  return output.text();
}

function wireLintScript(targetDir: string, force: boolean): string {
  const path = join(targetDir, "package.json");
  if (!existsSync(path)) return `no package.json; run the linter with: ${LINT_SCRIPT}`;
  const source = readFileSync(path, "utf8");
  const pkg = JSON.parse(source) as { scripts?: Record<string, string> };
  const existing = pkg.scripts?.["lint:ui"];
  if (existing === LINT_SCRIPT) return `kept    package.json script "lint:ui"`;
  if (existing && !force) return `skipped package.json script "lint:ui" (already set to "${existing}"; use --force)`;
  pkg.scripts = { ...pkg.scripts, "lint:ui": LINT_SCRIPT };
  const indent = /^([ \t]+)"/m.exec(source)?.[1] ?? "  ";
  writeFileSync(path, `${JSON.stringify(pkg, null, indent)}\n`);
  return `added   package.json script "lint:ui": "${LINT_SCRIPT}"`;
}
