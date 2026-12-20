// init: copies tokens, primitives, docs, agent rules, and a bundled linter into a project.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export type InitOptions = { mode: "app" | "landing"; force: boolean };

const LINT_SCRIPT = "node anti-slop/anti-slop.mjs check .";

export async function initProject(targetDir: string, options: InitOptions): Promise<{ log: string[] }> {
  const kit = fileURLToPath(new URL("../bindings/css/", import.meta.url));
  const repoRoot = fileURLToPath(new URL("../", import.meta.url));
  if (!existsSync(join(kit, "tokens.css"))) {
    throw new Error("init must run from the anti-slop-ui repository (bindings/css/ not found)");
  }
  const log: string[] = [];
  const write = (relativePath: string, content: string) => {
    const path = join(targetDir, relativePath);
    if (existsSync(path) && !options.force) {
      log.push(`skipped ${relativePath} (exists; use --force to overwrite)`);
      return;
    }
    writeFileSync(path, content);
    log.push(`wrote   ${relativePath}`);
  };

  mkdirSync(join(targetDir, "anti-slop"), { recursive: true });
  for (const name of ["tokens.css", "primitives.css", `${options.mode}.css`, "select.js"]) {
    write(`anti-slop/${name}`, readFileSync(join(kit, name), "utf8"));
  }
  for (const name of ["DESIGN.md", "THIRD_PARTY.md"]) {
    write(`anti-slop/${name}`, readFileSync(join(repoRoot, name), "utf8"));
  }
  mkdirSync(join(targetDir, "anti-slop/fonts"), { recursive: true });
  for (const name of readdirSync(join(kit, "fonts")).sort()) {
    const destination = join(targetDir, "anti-slop/fonts", name);
    if (existsSync(destination) && !options.force) {
      log.push(`skipped anti-slop/fonts/${name} (exists; use --force to overwrite)`);
      continue;
    }
    copyFileSync(join(kit, "fonts", name), destination);
    log.push(`wrote   anti-slop/fonts/${name}`);
  }
  write("anti-slop/anti-slop.mjs", await bundleLinter());
  write("AGENTS.ui.md", readFileSync(join(repoRoot, "AGENTS.ui.md"), "utf8").replaceAll("{{MODE}}", options.mode));
  log.push(wireLintScript(targetDir, options.force));

  log.push(
    "",
    "Next steps:",
    `  1. Link anti-slop/tokens.css, anti-slop/primitives.css, anti-slop/${options.mode}.css, and load anti-slop/select.js after your markup.`,
    `  2. Set <html data-ui-mode="${options.mode}" data-color-scheme="light" data-accent="teal">.`,
    "  3. Add this line to your AGENTS.md or CLAUDE.md: Follow AGENTS.ui.md for all UI work.",
  );
  return { log };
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
