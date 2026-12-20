import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { chromium, type Page } from "playwright";
import cssAdapter from "./adapters/css.ts";
import { GROUPS, PARITY_CASES, type ParityGroup } from "./cases.ts";
import { scorePixels } from "./score.ts";
import type { BindingCaseRenderer, BindingId, ParityCase } from "./types.ts";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OPENCODE_DIR = fileURLToPath(new URL("./opencode/", import.meta.url));
const CSS_DIR = join(ROOT, "bindings/css");

const BINDINGS: readonly BindingId[] = ["css", "react", "vue", "svelte"];
const FRAMEWORK_BINDINGS: readonly BindingId[] = ["react", "vue", "svelte"];
const OPENCODE_STYLESHEETS = [
  "styles/tokens/colors.css",
  "styles/tokens/theme.css",
  "actions/button/button.css",
  "actions/icon-button/icon-button.css",
  "forms/text-input/text-input.css",
  "forms/select/select.css",
  "forms/switch/switch.css",
  "forms/checkbox/checkbox-compact.css",
  "navigation/menu/menu.css",
];

const VIEWPORT = { width: 800, height: 300 };
const DEVICE_SCALE_FACTOR = 2;
const CLIP_PADDING = 6;
const SETTLE_MS = 260;
const SIZE_TOLERANCE = 0.01;

const USAGE = `Usage: bun tests/parity/run.ts [--binding <css|react|vue|svelte>] [--group <group>]...

Options:
  --binding <id>     Run one binding. Repeat to run several. Default: css plus every binding with adapters.
  --group <group>    Filter by case group: ${GROUPS.join(", ")}. Repeat to select several.
`;

class ParityError extends Error {}

type CaseResult = { name: string; passed: boolean; detail?: string };
type BindingResult = { results: CaseResult[]; worstMean: number; worstBad: number };
type Capture = { png: Buffer; width: number; height: number };
type Decoded = { width: number; height: number; pixels: Uint8Array };
type Interaction = "none" | "hover" | "pressed" | "focus";

main().catch((error: unknown) => {
  console.error(`parity: ${errorMessage(error)}`);
  process.exitCode = 1;
});

async function main(): Promise<void> {
  const [bindingsArg, groupsArg] = parseCli(process.argv.slice(2));
  const selectedBindings = bindingsArg ?? (await defaultBindings());
  const renderers = new Map<BindingId, BindingCaseRenderer[]>();
  for (const binding of selectedBindings) {
    const found = await discoverRenderers(binding);
    if (found.length === 0) throw new ParityError(`no renderer for binding "${binding}"`);
    renderers.set(binding, found);
  }

  const selectedGroups = new Set<string>(groupsArg ?? []);
  const selectedCases = selectedGroups.size ? PARITY_CASES.filter((c) => selectedGroups.has(c.group)) : PARITY_CASES;
  if (selectedCases.length === 0) throw new ParityError(`no cases match group ${[...selectedGroups].join(", ")}`);

  const assigned = new Map<BindingId, Map<string, BindingCaseRenderer>>();
  for (const binding of selectedBindings) {
    const map = new Map<string, BindingCaseRenderer>();
    for (const c of selectedCases) {
      const matches = renderers.get(binding)!.filter((r) => r.cases.some((prefix) => c.name.startsWith(prefix)));
      if (matches.length === 0) throw new ParityError(`${binding}: no renderer covers case "${c.name}"`);
      if (matches.length > 1) throw new ParityError(`${binding}: case "${c.name}" is covered by ${matches.length} renderers`);
      map.set(c.name, matches[0]!);
    }
    assigned.set(binding, map);
  }

  const browser = await chromium.launch();
  const workDir = mkdtempSync(join(tmpdir(), "anti-slop-parity-"));
  const results = new Map<BindingId, BindingResult>(
    selectedBindings.map((binding) => [binding, { results: [], worstMean: 0, worstBad: 0 }]),
  );
  let failed = false;

  try {
    const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: DEVICE_SCALE_FACTOR });
    const decodePage = await browser.newPage();
    const opencode = opencodeHead();
    const kit = kitHead();
    for (const c of selectedCases) {
      const caseId = `${c.scheme}-${c.name}`;
      const interaction = interactionFor(c);
      const reference = await capture(
        page,
        join(workDir, "opencode.html"),
        buildPage(opencode, c, c.opencode.html),
        c.opencode.target,
        c.opencode.focus,
        interaction,
      );
      const referencePixels = await decodePng(decodePage, reference.png);

      for (const binding of selectedBindings) {
        const bucket = results.get(binding)!;
        const renderer = assigned.get(binding)!.get(c.name)!;
        try {
          const rendered = await renderer.render(c.name);
          if (typeof rendered.html !== "string" || typeof rendered.target !== "string") {
            throw new Error("render() must return { html, target }");
          }
          const actual = await capture(
            page,
            join(workDir, "binding.html"),
            buildPage(kit, c, rendered.html),
            rendered.target,
            rendered.focus,
            interaction,
          );
          const actualPixels = await decodePng(decodePage, actual.png);
          const sizeMismatch =
            Math.abs(reference.width - actual.width) > SIZE_TOLERANCE ||
            Math.abs(reference.height - actual.height) > SIZE_TOLERANCE ||
            referencePixels.width !== actualPixels.width ||
            referencePixels.height !== actualPixels.height;
          if (sizeMismatch) {
            bucket.results.push({
              name: caseId,
              passed: false,
              detail: `size mismatch: opencode ${fmtSize(reference)} (${referencePixels.width}x${referencePixels.height}px), binding ${fmtSize(actual)} (${actualPixels.width}x${actualPixels.height}px)`,
            });
            continue;
          }
          const score = scorePixels(referencePixels.pixels, actualPixels.pixels, referencePixels.width, referencePixels.height);
          bucket.worstMean = Math.max(bucket.worstMean, score.meanAbs);
          bucket.worstBad = Math.max(bucket.worstBad, score.badFraction);
          bucket.results.push({
            name: caseId,
            passed: score.pass,
            detail: score.pass ? undefined : `mean ${score.meanAbs.toFixed(4)}, >8 ${score.badFraction.toFixed(4)}`,
          });
        } catch (error) {
          bucket.results.push({ name: caseId, passed: false, detail: errorMessage(error) });
        }
      }
    }
  } finally {
    await browser.close();
    rmSync(workDir, { recursive: true, force: true });
  }

  for (const binding of selectedBindings) {
    const bucket = results.get(binding)!;
    const failures = bucket.results.filter((r) => !r.passed);
    for (const failure of failures) console.log(`  ${failure.name}: ${failure.detail}`);
    const passed = bucket.results.length - failures.length;
    console.log(
      `parity ${binding}: ${bucket.results.length} cases, ${passed} passed, ${failures.length} failed, worst mean ${bucket.worstMean.toFixed(4)}, worst >8 ${bucket.worstBad.toFixed(4)}`,
    );
    if (failures.length) failed = true;
  }
  process.exitCode = failed ? 1 : 0;
}

function parseCli(argv: string[]): [BindingId[] | undefined, ParityGroup[] | undefined] {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        binding: { type: "string", multiple: true },
        group: { type: "string", multiple: true },
      },
      strict: true,
    });
  } catch (error) {
    throw new ParityError(`${errorMessage(error)}\n\n${USAGE}`);
  }
  if (parsed.positionals.length) throw new ParityError(`unexpected argument "${parsed.positionals[0]}"\n\n${USAGE}`);
  const rawBindings = parsed.values.binding ?? [];
  const bindings: BindingId[] = [];
  for (const value of rawBindings) {
    if (!BINDINGS.includes(value as BindingId)) throw new ParityError(`unknown binding "${value}". Use one of: ${BINDINGS.join(", ")}`);
    const binding = value as BindingId;
    if (!bindings.includes(binding)) bindings.push(binding);
  }
  const rawGroups = parsed.values.group ?? [];
  const groups: ParityGroup[] = [];
  for (const value of rawGroups) {
    if (!GROUPS.includes(value as ParityGroup)) throw new ParityError(`unknown group "${value}". Use one of: ${GROUPS.join(", ")}`);
    const group = value as ParityGroup;
    if (!groups.includes(group)) groups.push(group);
  }
  return [rawBindings.length ? bindings : undefined, rawGroups.length ? groups : undefined];
}

async function defaultBindings(): Promise<BindingId[]> {
  const chosen: BindingId[] = ["css"];
  for (const binding of FRAMEWORK_BINDINGS) {
    if ((await discoverRenderers(binding)).length > 0) chosen.push(binding);
  }
  return chosen;
}

async function discoverRenderers(binding: BindingId): Promise<BindingCaseRenderer[]> {
  if (binding === "css") return [cssAdapter];
  const dir = join(ROOT, "bindings", binding, "parity");
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir)
    .filter((name) => /\.(ts|tsx)$/.test(name) && !name.endsWith(".d.ts"))
    .sort();
  const found: BindingCaseRenderer[] = [];
  for (const file of files) {
    const module = await import(pathToFileURL(join(dir, file)).href);
    const renderer = module.default as Partial<BindingCaseRenderer> | undefined;
    if (!renderer || typeof renderer.render !== "function" || !Array.isArray(renderer.cases)) {
      throw new ParityError(`${binding}: ${file} must default-export a BindingCaseRenderer`);
    }
    if (renderer.binding !== binding) {
      throw new ParityError(`${binding}: ${file} declares binding "${String(renderer.binding)}"`);
    }
    found.push(renderer as BindingCaseRenderer);
  }
  return found;
}

function opencodeHead(): string {
  const links = OPENCODE_STYLESHEETS.map((path) => `<link rel=stylesheet href="${fileUrl(join(OPENCODE_DIR, path))}">`).join("");
  const font = fileUrl(join(CSS_DIR, "fonts/ibm-plex-sans-latin-wght-normal.woff2"));
  return `${links}<style>@font-face{font-family:"IBM Plex Sans Variable";font-weight:100 700;src:url("${font}") format("woff2-variations")}@layer base{button,input{background-color:transparent;border:0;font:inherit;letter-spacing:inherit;color:inherit;padding:0}} html,body{margin:0} body{font:440 13px/20px "IBM Plex Sans Variable";padding:40px;background:var(--v2-background-bg-base);color:var(--v2-text-text-base);-webkit-font-smoothing:antialiased}</style>`;
}

function kitHead(): string {
  const links = ["tokens.css", "primitives.css"]
    .map((name) => `<link rel=stylesheet href="${fileUrl(join(CSS_DIR, name))}">`)
    .join("");
  return `${links}<style>html,body{margin:0} body{padding:40px;background:var(--surface)}</style>`;
}

function buildPage(pageHead: string, c: ParityCase, html: string): string {
  const vars: string[] = [];
  if (c.accentHex) vars.push(`--accent:#${c.accentHex};`);
  if (c.focusHex) vars.push(`--focus:#${c.focusHex[c.scheme]};`);
  return `<!doctype html><html data-color-scheme="${c.scheme}" data-accent="${c.accent}" style="${vars.join("")}"><head>${pageHead}</head><body>${html}</body></html>`;
}

// Icon buttons carry data-state="pressed" in the markup, so a live hover and mouse down would
// layer :hover over the pressed rule. OpenCode's hover rule has higher specificity than its pressed
// rule there, so the two sides diverge. Keep pressed markup-driven, as in the reference runner.
function interactionFor(c: ParityCase): Interaction {
  if (c.state === "rest" || c.state === "invalid" || c.state === "disabled") return "none";
  if (c.group === "icon-button" && c.state === "pressed") return "none";
  return c.state;
}

async function capture(
  page: Page,
  path: string,
  html: string,
  targetSelector: string,
  focusSelector: string | undefined,
  interaction: Interaction,
): Promise<Capture> {
  writeFileSync(path, html);
  await page.goto("about:blank");
  await page.goto(pathToFileURL(path).href, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.mouse.move(0, 0);
  await page.mouse.up();
  const target = await single(page, targetSelector);
  const box = await target.boundingBox();
  if (!box) throw new Error(`no bounding box for ${targetSelector}`);
  try {
    if (interaction === "hover") await target.hover();
    if (interaction === "pressed") {
      await target.hover();
      await page.mouse.down();
    }
    if (interaction === "focus") await (await single(page, focusSelector ?? targetSelector)).focus();
    await page.waitForTimeout(SETTLE_MS);
    const png = await page.screenshot({
      clip: {
        x: box.x - CLIP_PADDING,
        y: box.y - CLIP_PADDING,
        width: Math.ceil(box.width) + CLIP_PADDING * 2,
        height: Math.ceil(box.height) + CLIP_PADDING * 2,
      },
    });
    return { png, width: box.width, height: box.height };
  } finally {
    await page.mouse.up();
  }
}

async function single(page: Page, selector: string) {
  const locator = page.locator(selector);
  if ((await locator.count()) === 0) throw new Error(`no element matches ${selector}`);
  return locator.first();
}

async function decodePng(page: Page, png: Buffer): Promise<Decoded> {
  const result = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no 2d canvas context");
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < data.length; i += chunk) {
      binary += String.fromCharCode(...data.subarray(i, i + chunk));
    }
    return { width: canvas.width, height: canvas.height, data: btoa(binary) };
  }, png.toString("base64"));
  const buffer = Buffer.from(result.data, "base64");
  return { width: result.width, height: result.height, pixels: new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength) };
}

function fileUrl(path: string): string {
  return pathToFileURL(path).href;
}

function fmtSize(capture: Capture): string {
  return `${capture.width.toFixed(2)}x${capture.height.toFixed(2)}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
