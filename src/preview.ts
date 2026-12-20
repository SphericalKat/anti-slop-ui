// preview: serves examples/ (and the bindings/css stylesheets they link) on localhost.

import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const servedDirs = ["examples", "bindings/css"].map((dir) => join(root, dir) + sep);

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: Number(process.env.PORT ?? 4173),
  async fetch(req) {
    const pathname = decodeURIComponent(new URL(req.url).pathname);
    if (pathname === "/") return Response.redirect("/examples/", 302);
    const filePath = join(root, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
    if (!servedDirs.some((dir) => filePath.startsWith(dir))) return new Response("Not found", { status: 404 });
    const file = Bun.file(filePath);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    return new Response(file);
  },
});

const base = new URL("examples/", server.url);
console.log(`Serving examples at ${base.href}`);
console.log(`  App mode:     ${new URL("app.html", base).href}`);
console.log(`  Landing mode: ${new URL("landing.html", base).href}`);
console.log("Press Ctrl+C to stop.");
