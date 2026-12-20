// Generates registry/tokens.css and registry/r/anti-slop.json.
// Component files are read from bindings/react/src by the shadcn CLI, unchanged.

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TOKENS_CSS = join(ROOT, "bindings/css/tokens.css");
const FONTS = join(ROOT, "bindings/css/fonts");
const OUT_TOKENS = join(ROOT, "registry/tokens.css");
const REGISTRY = join(ROOT, "registry/registry.json");
const OUT_DIR = join(ROOT, "registry/r");
const SHADCN = join(ROOT, "node_modules/shadcn/dist/index.js");

export function embedFonts(css: string): string {
  return css.replace(/url\("fonts\/([^"]+)"\)/g, (_match, name: string) => {
    const font = readFileSync(join(FONTS, name));
    return `url("data:font/woff2;base64,${font.toString("base64")}")`;
  });
}

function buildTokensCss(): void {
  const css = readFileSync(TOKENS_CSS, "utf8");
  const embedded = embedFonts(css);
  if (/url\("fonts\//.test(embedded)) throw new Error("build-registry: a font URL was not embedded");
  mkdirSync(dirname(OUT_TOKENS), { recursive: true });
  writeFileSync(OUT_TOKENS, embedded);
}

function runShadcnBuild(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  const result = spawnSync(process.execPath, [SHADCN, "build", REGISTRY, "--output", OUT_DIR], {
    cwd: ROOT,
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error(`build-registry: shadcn build exited with ${result.status}`);
}

if (import.meta.main) {
  buildTokensCss();
  runShadcnBuild();
}
