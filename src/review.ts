// Human-in-the-loop UI review server for hill-climbing non-slop agent outputs.
// Serves evals/, examples/, and systems/ demos with Approve/Reject verdicts saved to evals/reviews.json.

import { existsSync, mkdirSync, readdirSync, readFileSync, appendFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { lintPaths, RULES, type Finding } from "./lint-static.ts";

type VerdictStatus = "approved" | "rejected" | "pending";

type Verdict = {
  id: string;
  status: VerdictStatus;
  tags: string[];
  note: string;
  updatedAt: string;
};

type EvalMeta = {
  title?: string;
  prompt?: string;
  system?: string;
  model?: string;
};

type ReviewItem = {
  id: string;
  group: string;
  title: string;
  url: string;
  filePath: string;
  meta: EvalMeta;
  lintFindings: { where: string; rule: string; message: string; match: string }[];
  verdict: Verdict | null;
};

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const EVALS_DIR = join(ROOT, "evals");
const REVIEWS_FILE = join(EVALS_DIR, "reviews.json");
const REVIEWS_LOG = join(EVALS_DIR, "reviews.jsonl");
const SERVED_DIRS = ["evals", "examples", "systems", "bindings/css"].map((dir) => join(ROOT, dir) + sep);

const QUICK_TAGS = [
  "prompt leakage",
  "cyber // slop",
  "glowing status dot",
  "redundant subheadings",
  "filler copy",
  "cookie-cutter layout",
  "off-system style",
  "broken layout",
];

const port = Number(process.env.PORT ?? 4174);

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === "/" || pathname === "/index.html") {
      return new Response(renderReviewerHtml(), { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    if (pathname === "/api/items" && req.method === "GET") {
      return Response.json({ items: discoverItems(), quickTags: QUICK_TAGS });
    }
    if (pathname === "/api/verdict" && req.method === "POST") {
      return handleVerdictPost(req);
    }

    const filePath = resolve(ROOT, pathname.replace(/^\/+/, ""));
    if (!SERVED_DIRS.some((dir) => filePath.startsWith(dir))) {
      return new Response("Not found", { status: 404 });
    }
    const file = Bun.file(filePath);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    return new Response(file);
  },
});

console.log(`UI review tool running at ${server.url.href}`);
console.log(`Verdicts save to ${relative(ROOT, REVIEWS_FILE)}`);
console.log("Press Ctrl+C to stop.");

async function handleVerdictPost(req: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return Response.json({ error: "Expected JSON object" }, { status: 400 });
  }
  const record = body as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id.trim() : "";
  const status = record.status;
  if (!id || (status !== "approved" && status !== "rejected" && status !== "pending")) {
    return Response.json({ error: "Need valid id and status (approved|rejected|pending)" }, { status: 400 });
  }
  const tags = Array.isArray(record.tags) ? record.tags.filter((t): t is string => typeof t === "string") : [];
  const note = typeof record.note === "string" ? record.note.trim() : "";

  const reviews = loadReviews();
  const verdict: Verdict = {
    id,
    status,
    tags,
    note,
    updatedAt: new Date().toISOString(),
  };
  if (status === "pending" && tags.length === 0 && note === "") {
    delete reviews[id];
  } else {
    reviews[id] = verdict;
  }
  saveReviews(reviews, verdict);
  return Response.json({ ok: true, verdict: reviews[id] ?? null });
}

function loadReviews(): Record<string, Verdict> {
  if (!existsSync(REVIEWS_FILE)) return {};
  try {
    return JSON.parse(readFileSync(REVIEWS_FILE, "utf8")) as Record<string, Verdict>;
  } catch {
    return {};
  }
}

function saveReviews(reviews: Record<string, Verdict>, latest: Verdict): void {
  mkdirSync(EVALS_DIR, { recursive: true });
  writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2) + "\n");
  appendFileSync(REVIEWS_LOG, JSON.stringify(latest) + "\n");
}

function discoverItems(): ReviewItem[] {
  const reviews = loadReviews();
  const items: ReviewItem[] = [];

  // 1. Agent eval outputs: evals/<run>/<case>/index.html
  if (existsSync(EVALS_DIR)) {
    for (const runEntry of readdirSync(EVALS_DIR, { withFileTypes: true }).sort((a, b) => b.name.localeCompare(a.name))) {
      if (!runEntry.isDirectory()) continue;
      const runDir = join(EVALS_DIR, runEntry.name);
      for (const caseEntry of readdirSync(runDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        if (!caseEntry.isDirectory()) continue;
        const htmlPath = join(runDir, caseEntry.name, "index.html");
        if (!existsSync(htmlPath)) continue;
        const meta = readMeta(join(runDir, caseEntry.name, "meta.json"));
        const id = `evals/${runEntry.name}/${caseEntry.name}`;
        items.push({
          id,
          group: `eval: ${runEntry.name}`,
          title: meta.title ?? caseEntry.name,
          url: `/${id}/index.html`,
          filePath: relative(ROOT, htmlPath),
          meta,
          lintFindings: formatFindings(lintPaths([dirname(htmlPath)]).findings),
          verdict: reviews[id] ?? null,
        });
      }
    }
  }

  // 2. Pulled real systems: systems/<name>/demo.html
  const systemsDir = join(ROOT, "systems");
  if (existsSync(systemsDir)) {
    for (const entry of readdirSync(systemsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory()) continue;
      const demoPath = join(systemsDir, entry.name, "demo.html");
      if (!existsSync(demoPath)) continue;
      const id = `systems/${entry.name}/demo.html`;
      items.push({
        id,
        group: "systems",
        title: `${entry.name} demo`,
        url: `/${id}`,
        filePath: id,
        meta: { system: entry.name },
        lintFindings: formatFindings(lintPaths([demoPath]).findings),
        verdict: reviews[id] ?? null,
      });
    }
  }

  // 3. Repo examples: examples/*.html
  const examplesDir = join(ROOT, "examples");
  if (existsSync(examplesDir)) {
    for (const entry of readdirSync(examplesDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isFile() || !entry.name.endsWith(".html") || entry.name === "index.html") continue;
      const htmlPath = join(examplesDir, entry.name);
      const id = `examples/${entry.name}`;
      items.push({
        id,
        group: "examples",
        title: entry.name.replace(/\.html$/, ""),
        url: `/${id}`,
        filePath: id,
        meta: {},
        lintFindings: formatFindings(lintPaths([htmlPath]).findings),
        verdict: reviews[id] ?? null,
      });
    }
  }

  return items;
}

function readMeta(path: string): EvalMeta {
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, "utf8")) as EvalMeta;
  } catch {
    return {};
  }
}

function formatFindings(findings: Finding[]) {
  return findings.map((f) => ({
    where: `${relative(ROOT, f.file)}:${f.line}:${f.column}`,
    rule: f.rule,
    message: RULES[f.rule].message,
    match: f.match,
  }));
}

function renderReviewerHtml(): string {
  return `<!doctype html>
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="graphite">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>anti-slop-ui · Human Review</title>
<link rel="stylesheet" href="/bindings/css/tokens.css">
<link rel="stylesheet" href="/bindings/css/primitives.css">
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; overflow: hidden; background: var(--bg); color: var(--ink); font-family: var(--font-sans); font-size: var(--text-base); line-height: var(--leading-base); }
  .shell { display: grid; grid-template-columns: 260px minmax(0, 1fr); height: 100vh; }
  .rail { display: flex; flex-direction: column; border-right: 1px solid var(--rule); background: var(--surface-subtle); min-height: 0; }
  .rail-head { padding: 12px; border-bottom: 1px solid var(--rule); display: flex; flex-direction: column; gap: 8px; }
  .rail-head h1 { margin: 0; font-size: 14px; font-weight: 600; }
  .filters { display: flex; gap: 4px; flex-wrap: wrap; }
  .rail-list { flex: 1; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 12px; }
  .group-title { font-size: 12px; font-weight: 530; color: var(--ink-faint); padding: 0 8px 4px; }
  .item-btn {
    width: 100%; text-align: left; background: transparent; border: 0; border-radius: var(--radius-md);
    padding: 7px 8px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px;
    color: var(--ink); font: inherit; font-size: 13px;
  }
  .item-btn:hover { background: var(--overlay-hover); }
  .item-btn[aria-current="true"] { background: var(--accent-selected); font-weight: 530; }
  .item-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .main { display: grid; grid-template-rows: auto 1fr auto; min-width: 0; min-height: 0; background: var(--bg); }
  .topbar {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    padding: 10px 14px; background: var(--surface); border-bottom: 1px solid var(--rule);
  }
  .topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .topbar-title { font-size: 14px; font-weight: 600; }
  .topbar-meta { font-size: 12px; color: var(--ink-muted); }
  .topbar-right { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .stage {
    position: relative; overflow: auto; display: flex; justify-content: center; align-items: flex-start;
    padding: 16px; min-height: 0; background: var(--well);
  }
  .frame-wrap {
    background: #fff; border: 1px solid var(--rule); border-radius: var(--radius-lg);
    overflow: hidden; box-shadow: var(--elevation-edge); transform-origin: top center;
  }
  .frame-wrap.full { width: 100%; height: 100%; }
  .frame-wrap iframe { display: block; border: 0; width: 100%; height: 100%; background: #fff; }
  .lint-drawer {
    position: absolute; top: 12px; right: 12px; width: min(440px, calc(100% - 24px)); max-height: calc(100% - 24px);
    overflow-y: auto; background: var(--surface); border: 1px solid var(--rule); border-radius: var(--radius-lg);
    box-shadow: var(--elevation-floating); padding: 12px; z-index: 10; font-size: 12px;
  }
  .lint-drawer[hidden] { display: none; }
  .lint-row { padding: 6px 0; border-bottom: 1px solid var(--rule); }
  .lint-row:last-child { border-bottom: 0; }
  .verdict-bar {
    background: var(--surface); border-top: 1px solid var(--rule); padding: 12px 14px;
    display: flex; flex-direction: column; gap: 10px;
  }
  .prompt-line { font-size: 12px; color: var(--ink-muted); }
  .tags-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .tag-chip {
    appearance: none; border: 1px solid var(--rule); background: var(--surface-subtle); color: var(--ink-muted);
    border-radius: var(--radius-sm); padding: 3px 8px; font: inherit; font-size: 12px; cursor: pointer;
  }
  .tag-chip[aria-pressed="true"] {
    background: var(--state-danger-bg); color: var(--state-danger-fg); border-color: var(--state-danger-fg); font-weight: 530;
  }
  .verdict-controls { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .verdict-controls input { flex: 1; min-width: 240px; }
  .status-text { font-size: 12px; color: var(--ink-muted); margin-left: auto; }
  .empty { padding: 32px; color: var(--ink-muted); text-align: left; }
</style>
</head>
<body>
<div class="shell">
  <aside class="rail">
    <div class="rail-head">
      <h1>Human review</h1>
      <div class="filters" id="filters"></div>
    </div>
    <div class="rail-list" id="rail-list"></div>
  </aside>
  <main class="main">
    <header class="topbar">
      <div class="topbar-left">
        <span class="topbar-title" id="item-title">Select a page</span>
        <span class="topbar-meta" id="item-meta"></span>
      </div>
      <div class="topbar-right">
        <div data-component="segmented" id="viewport-seg">
          <button type="button" data-vp="full" aria-pressed="true">Fit</button>
          <button type="button" data-vp="1440" aria-pressed="false">1440</button>
          <button type="button" data-vp="390" aria-pressed="false">390</button>
        </div>
        <button type="button" data-component="button" data-variant="secondary" data-size="sm" id="btn-scheme">Toggle dark</button>
        <button type="button" data-component="button" data-variant="secondary" data-size="sm" id="btn-lint">Lint (0)</button>
        <a data-component="button" data-variant="ghost" data-size="sm" id="btn-open" href="#" target="_blank" rel="noopener">Open tab</a>
      </div>
    </header>
    <div class="stage" id="stage">
      <div class="frame-wrap full" id="frame-wrap"><iframe id="preview" title="Candidate UI"></iframe></div>
      <div class="lint-drawer" id="lint-drawer" hidden></div>
    </div>
    <section class="verdict-bar">
      <div class="prompt-line" id="prompt-line" hidden></div>
      <div class="tags-row" id="tags-row"></div>
      <div class="verdict-controls">
        <input data-component="input" id="note-input" type="text" placeholder="Describe what went wrong (or why it works)...">
        <button type="button" data-component="button" data-variant="danger" id="btn-reject">Reject</button>
        <button type="button" data-component="button" data-variant="primary" id="btn-approve">Approve</button>
        <button type="button" data-component="button" data-variant="ghost" id="btn-clear">Clear</button>
        <span class="status-text" id="save-status">Keys: j/k navigate · a approve · r reject</span>
      </div>
    </section>
  </main>
</div>
<script>
let items = [];
let quickTags = [];
let filter = "all";
let currentId = null;
let viewport = "full";
let selectedTags = new Set();
let iframeScheme = "light";

const railList = document.getElementById("rail-list");
const filtersEl = document.getElementById("filters");
const itemTitle = document.getElementById("item-title");
const itemMeta = document.getElementById("item-meta");
const promptLine = document.getElementById("prompt-line");
const preview = document.getElementById("preview");
const frameWrap = document.getElementById("frame-wrap");
const stage = document.getElementById("stage");
const lintBtn = document.getElementById("btn-lint");
const lintDrawer = document.getElementById("lint-drawer");
const openBtn = document.getElementById("btn-open");
const tagsRow = document.getElementById("tags-row");
const noteInput = document.getElementById("note-input");
const saveStatus = document.getElementById("save-status");

async function load() {
  const res = await fetch("/api/items");
  const data = await res.json();
  items = data.items;
  quickTags = data.quickTags;
  renderFilters();
  renderTags();
  renderList();
  if (!currentId && items[0]) selectItem(items[0].id);
  else if (currentId) selectItem(currentId, false);
}

function visibleItems() {
  return items.filter((item) => {
    const status = item.verdict?.status ?? "pending";
    if (filter === "all") return true;
    return status === filter;
  });
}

function renderFilters() {
  const counts = {
    all: items.length,
    pending: items.filter((i) => !i.verdict || i.verdict.status === "pending").length,
    rejected: items.filter((i) => i.verdict?.status === "rejected").length,
    approved: items.filter((i) => i.verdict?.status === "approved").length,
  };
  filtersEl.innerHTML = "";
  for (const [key, label] of [["all", "All"], ["pending", "Open"], ["rejected", "Rejected"], ["approved", "Approved"]]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-component", "button");
    btn.setAttribute("data-size", "sm");
    btn.setAttribute("data-variant", filter === key ? "primary" : "secondary");
    btn.textContent = label + " (" + counts[key] + ")";
    btn.onclick = () => { filter = key; renderFilters(); renderList(); };
    filtersEl.append(btn);
  }
}

function renderList() {
  railList.innerHTML = "";
  const list = visibleItems();
  if (!list.length) {
    railList.innerHTML = '<div class="empty">No pages in this filter.</div>';
    return;
  }
  const groups = new Map();
  for (const item of list) {
    if (!groups.has(item.group)) groups.set(item.group, []);
    groups.get(item.group).push(item);
  }
  for (const [groupName, groupItems] of groups) {
    const box = document.createElement("div");
    const head = document.createElement("div");
    head.className = "group-title";
    head.textContent = groupName;
    box.append(head);
    for (const item of groupItems) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "item-btn";
      btn.setAttribute("aria-current", item.id === currentId ? "true" : "false");
      const name = document.createElement("span");
      name.className = "item-name";
      name.textContent = item.title;
      const badge = document.createElement("span");
      badge.setAttribute("data-component", "tag");
      const st = item.verdict?.status ?? "pending";
      if (st === "approved") { badge.setAttribute("data-variant", "success"); badge.textContent = "ok"; }
      else if (st === "rejected") { badge.setAttribute("data-variant", "danger"); badge.textContent = "slop"; }
      else { badge.textContent = "open"; }
      btn.append(name, badge);
      btn.onclick = () => selectItem(item.id);
      box.append(btn);
    }
    railList.append(box);
  }
}

function renderTags() {
  tagsRow.innerHTML = "";
  for (const tag of quickTags) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tag-chip";
    btn.textContent = tag;
    btn.setAttribute("aria-pressed", selectedTags.has(tag) ? "true" : "false");
    btn.onclick = () => {
      if (selectedTags.has(tag)) selectedTags.delete(tag);
      else selectedTags.add(tag);
      renderTags();
    };
    tagsRow.append(btn);
  }
}

function selectItem(id, reloadIframe = true) {
  const item = items.find((x) => x.id === id);
  if (!item) return;
  currentId = id;
  itemTitle.textContent = item.title;
  itemMeta.textContent = item.filePath + (item.meta.system ? " · " + item.meta.system : "");
  if (item.meta.prompt) {
    promptLine.hidden = false;
    promptLine.textContent = "Prompt: " + item.meta.prompt;
  } else {
    promptLine.hidden = true;
  }
  openBtn.href = item.url;
  if (reloadIframe) preview.src = item.url;
  selectedTags = new Set(item.verdict?.tags ?? []);
  noteInput.value = item.verdict?.note ?? "";
  renderTags();
  renderLint(item);
  renderList();
  applyViewport();
}

function renderLint(item) {
  const n = item.lintFindings.length;
  lintBtn.textContent = "Lint (" + n + ")";
  if (!n) {
    lintDrawer.innerHTML = "<strong>0 static lint findings.</strong>";
    return;
  }
  lintDrawer.innerHTML = item.lintFindings
    .map((f) => '<div class="lint-row"><strong>' + f.rule + '</strong> · ' + f.where + '<br>' + f.message + ': <code>' + escapeHtml(f.match) + '</code></div>')
    .join("");
}

function escapeHtml(s) {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function applyViewport() {
  frameWrap.classList.toggle("full", viewport === "full");
  if (viewport === "full") {
    frameWrap.style.width = "";
    frameWrap.style.height = "";
    frameWrap.style.transform = "";
    return;
  }
  const w = Number(viewport);
  const h = w === 390 ? 844 : 900;
  const availW = stage.clientWidth - 32;
  const scale = w > availW ? Math.max(0.35, availW / w) : 1;
  frameWrap.style.width = w + "px";
  frameWrap.style.height = h + "px";
  frameWrap.style.transform = scale < 1 ? "scale(" + scale.toFixed(3) + ")" : "";
}

async function saveVerdict(status) {
  if (!currentId) return;
  const payload = {
    id: currentId,
    status,
    tags: status === "pending" ? [] : [...selectedTags],
    note: status === "pending" ? "" : noteInput.value.trim(),
  };
  const res = await fetch("/api/verdict", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  const item = items.find((x) => x.id === currentId);
  if (item) item.verdict = data.verdict;
  saveStatus.textContent = "Saved " + status + " to evals/reviews.json";
  renderFilters();
  renderList();
}

function step(delta) {
  const list = visibleItems();
  const idx = list.findIndex((x) => x.id === currentId);
  if (idx === -1) return;
  const next = list[idx + delta];
  if (next) selectItem(next.id);
}

document.getElementById("viewport-seg").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-vp]");
  if (!btn) return;
  viewport = btn.dataset.vp;
  for (const b of document.querySelectorAll("#viewport-seg button")) {
    b.setAttribute("aria-pressed", b === btn ? "true" : "false");
  }
  applyViewport();
});

document.getElementById("btn-scheme").addEventListener("click", () => {
  iframeScheme = iframeScheme === "light" ? "dark" : "light";
  try {
    preview.contentDocument?.documentElement.setAttribute("data-color-scheme", iframeScheme);
  } catch {}
});

lintBtn.addEventListener("click", () => { lintDrawer.hidden = !lintDrawer.hidden; });
document.getElementById("btn-approve").addEventListener("click", () => saveVerdict("approved"));
document.getElementById("btn-reject").addEventListener("click", () => saveVerdict("rejected"));
document.getElementById("btn-clear").addEventListener("click", () => {
  selectedTags.clear();
  noteInput.value = "";
  renderTags();
  saveVerdict("pending");
});
window.addEventListener("resize", applyViewport);
window.addEventListener("keydown", (e) => {
  if (document.activeElement === noteInput || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "j") step(1);
  else if (e.key === "k") step(-1);
  else if (e.key === "a") saveVerdict("approved");
  else if (e.key === "r") saveVerdict("rejected");
});

load();
</script>
</body>
</html>`;
}
