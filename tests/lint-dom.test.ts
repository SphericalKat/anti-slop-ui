import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lintDom } from "../src/lint-dom.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const tokens = readFileSync(join(root, "bindings/css/tokens.css"), "utf8");
const primitives = readFileSync(join(root, "bindings/css/primitives.css"), "utf8");

const PAGE = `<!doctype html>
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
<head>
  <meta charset="utf-8">
  <title>Bundled kit</title>
  <link rel="stylesheet" href="/bundle.css">
  <style>
    body { margin: 0; padding: 24px; background: var(--bg); color: var(--ink); font-family: var(--font-sans); font-size: var(--text-base); font-weight: var(--weight-body); }
    h1 { margin: 0 0 8px; font-size: var(--text-md); font-weight: var(--weight-title); }
    p { margin: 0 0 12px; }
    .card { box-shadow: rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, var(--elevation-control); }
  </style>
</head>
<body>
  <main>
    <h1>March statement</h1>
    <p class="card">218 bank lines checked against 231 open invoices.</p>
    <button type="button" data-component="button" data-variant="primary">Approve run</button>
  </main>
</body>
</html>`;

const chromiumReady = await (async () => {
  try {
    const { chromium } = await import("playwright");
    return existsSync(chromium.executablePath());
  } catch {
    return false;
  }
})();

async function withBundle(extraCss: string, run: (url: string) => Promise<void>): Promise<void> {
  const bundle = `${tokens}\n${primitives}\n${extraCss}`;
  const server = Bun.serve({
    port: 0,
    hostname: "127.0.0.1",
    fetch(request) {
      const path = new URL(request.url).pathname;
      if (path === "/bundle.css") return new Response(bundle, { headers: { "content-type": "text/css" } });
      if (path === "/") return new Response(PAGE, { headers: { "content-type": "text/html" } });
      return new Response("not found", { status: 404 });
    },
  });
  try {
    await run(`http://127.0.0.1:${server.port}/`);
  } finally {
    server.stop(true);
  }
}

describe.skipIf(!chromiumReady)("rendered DOM gate on bundled stylesheets", () => {
  test("accepts kit tokens and primitives inlined in one stylesheet", async () => {
    await withBundle("", async (url) => {
      expect(await lintDom(url, { scheme: "light" })).toEqual([]);
    });
  }, 30_000);

  test("rejects an overridden elevation token in a bundled stylesheet", async () => {
    await withBundle(":root { --elevation-control: 0 0 10px red; }", async (url) => {
      const findings = await lintDom(url, { scheme: "light" });
      expect(findings.filter((finding) => finding.rule === "V4-shadows-glows").map((finding) => finding.match)).toContain(
        "--elevation-control",
      );
    });
  }, 30_000);

  test("rejects a gradient layer token defined in a bundled stylesheet", async () => {
    await withBundle(":root { --sheen-slop: linear-gradient(90deg, red, blue); }", async (url) => {
      const findings = await lintDom(url, { scheme: "light" });
      expect(findings.filter((finding) => finding.rule === "V1-gradients").map((finding) => finding.match)).toContain(
        "--sheen-slop",
      );
    });
  }, 30_000);
});
