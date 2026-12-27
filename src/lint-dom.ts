// Rendered DOM gate: checks structure, tokenized effects, copy, type, and contrast.

import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { contrastRatio, composite, parseColor, type Rgba } from "./contrast.ts";
import { findCopyIssues, type RuleId } from "./lint-static.ts";

export type DomFinding = { where: string; rule: RuleId; match: string };
export type DomOptions = { mode?: "app" | "landing"; scheme?: "light" | "dark"; accent?: string };

export class PlaywrightMissingError extends Error {
  constructor() {
    super("check:dom needs Playwright. Install it with: npm i -D playwright && npx playwright install chromium");
  }
}

export async function lintDom(target: string, options: DomOptions = {}): Promise<DomFinding[]> {
  const url = toUrl(target);
  let chromium: typeof import("playwright").chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new PlaywrightMissingError();
  }
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    if (options.scheme) await page.emulateMedia({ colorScheme: options.scheme });
    await page.goto(url, { waitUntil: "load" });
    if (options.scheme) await page.evaluate((scheme) => document.documentElement.setAttribute("data-color-scheme", scheme), options.scheme);
    if (options.accent) await page.evaluate((accent) => document.documentElement.setAttribute("data-accent", accent), options.accent);
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
    );
    const snapshot: Snapshot = await page.evaluate(collectSnapshot, readReferenceTokens());
    const mode = options.mode ?? (snapshot.declaredMode === "landing" ? "landing" : "app");
    return evaluate(snapshot, mode).map((finding) => ({ ...finding, where: `${target} ${finding.where}`.trim() }));
  } finally {
    await browser.close();
  }
}

function toUrl(target: string): string {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(target)) return target;
  const path = resolve(target);
  if (!existsSync(path)) throw new Error(`no such file: ${target}`);
  return pathToFileURL(path).href;
}

/** The kit's tokens.css, used to recognize its declarations inside bundled stylesheets. */
function readReferenceTokens(): string | null {
  const here = fileURLToPath(new URL(".", import.meta.url));
  for (const candidate of [join(here, "tokens.css"), join(here, "../bindings/css/tokens.css")]) {
    if (existsSync(candidate)) return readFileSync(candidate, "utf8");
  }
  return null;
}

type TextSample = {
  path: string;
  text: string;
  color: string;
  backgrounds: { value: string; opacity: number }[];
  hasImageBackground: boolean;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  fontFamily: string;
  disabled: boolean;
  inCode: boolean;
  attribute: boolean;
};

type Snapshot = {
  declaredMode: string | null;
  h1Count: number;
  sectionBands: number;
  centered: { path: string; text: string }[];
  primaries: string[];
  styleHits: { rule: RuleId; path: string; value: string }[];
  texts: TextSample[];
  statCards: string[];
  avatars: { path: string; color: string }[];
  statusDotTags: string[];
  clippedControls: { path: string; detail: string }[];
  elevationValues: string[];
  textShadowValues: string[];
  layerValues: string[];
  typeSizes: number[];
  typeWeights: number[];
  modeTypeSizes: number[];
  untrustedElevationTokens: string[];
  untrustedLayerTokens: string[];
};

function evaluate(snapshot: Snapshot, mode: "app" | "landing"): DomFinding[] {
  const findings: DomFinding[] = [];
  if (snapshot.h1Count !== 1) findings.push({ where: "h1", rule: "D1-single-h1", match: `${snapshot.h1Count} visible <h1>` });
  for (const centered of snapshot.centered) findings.push({ where: centered.path, rule: "D2-start-aligned", match: centered.text });
  if (mode === "landing" && (snapshot.sectionBands < 1 || snapshot.sectionBands > 5)) {
    findings.push({ where: "main", rule: "D3-section-bands", match: `${snapshot.sectionBands} bands` });
  }
  if (snapshot.primaries.length > 2) {
    findings.push({ where: snapshot.primaries.join(", "), rule: "D4-primary-ctas", match: `${snapshot.primaries.length} primary buttons` });
  }
  for (const hit of snapshot.styleHits) findings.push({ where: hit.path, rule: hit.rule, match: hit.value });
  for (const path of snapshot.statCards) findings.push({ where: path, rule: "D7-stat-cards", match: "three oversized number children" });
  for (const avatar of snapshot.avatars) findings.push({ where: avatar.path, rule: "D9-letter-avatars", match: avatar.color });
  for (const path of snapshot.statusDotTags) findings.push({ where: path, rule: "V13-status-dot-tag", match: "status-dot inside tag" });
  for (const clipped of snapshot.clippedControls) findings.push({ where: clipped.path, rule: "D10-clipped-or-nonconcentric", match: clipped.detail });
  for (const token of snapshot.untrustedElevationTokens) findings.push({ where: "stylesheet", rule: "V4-shadows-glows", match: token });
  for (const token of snapshot.untrustedLayerTokens) findings.push({ where: "stylesheet", rule: "V1-gradients", match: token });

  const sizes = new Set((mode === "landing" ? snapshot.typeSizes : snapshot.modeTypeSizes).map((size) => Math.round(size * 100) / 100));
  const weights = new Set(snapshot.typeWeights);
  for (const text of snapshot.texts) {
    if (!text.inCode) {
      for (const issue of findCopyIssues(text.text)) findings.push({ where: text.path, rule: issue.rule, match: issue.match });
      if (/mono|monospace|ui-monospace/i.test(text.fontFamily)) {
        findings.push({ where: text.path, rule: "D6-mono-decoration", match: text.text.slice(0, 80) });
      }
      const sizeAllowed = [...sizes].some((size) => Math.abs(size - text.fontSize) < 0.01);
      const weightAllowed = [...weights].some((weight) => Math.abs(weight - text.fontWeight) < 1);
      const trackingAllowed = Math.abs(text.letterSpacing) <= text.fontSize * 0.01 || Math.abs(text.letterSpacing + 0.04) < 0.01;
      if (!sizeAllowed || !weightAllowed || !trackingAllowed) {
        findings.push({
          where: text.path,
          rule: "D8-type-scale",
          match: `${text.fontSize}px ${text.fontWeight} ${text.letterSpacing}px`,
        });
      }
    }
    if (text.attribute || text.disabled || text.hasImageBackground) continue;
    const ratio = textContrast(text);
    if (ratio === null) continue;
    const large = text.fontSize >= 24 || (text.fontSize >= 18.66 && text.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) {
      findings.push({ where: text.path, rule: "D5-contrast", match: `${ratio.toFixed(2)}:1 "${text.text.slice(0, 40)}"` });
    }
  }
  return findings;
}

function textContrast(text: TextSample): number | null {
  const foreground = parseColor(text.color);
  if (!foreground) return null;
  const over = (top: Rgba, bottom: Rgba): Rgba => {
    const alpha = top.a + bottom.a * (1 - top.a);
    if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: (top.r * top.a + bottom.r * bottom.a * (1 - top.a)) / alpha,
      g: (top.g * top.a + bottom.g * bottom.a * (1 - top.a)) / alpha,
      b: (top.b * top.a + bottom.b * bottom.a * (1 - top.a)) / alpha,
      a: alpha,
    };
  };
  let content = foreground;
  let background: Rgba = { r: 0, g: 0, b: 0, a: 0 };
  for (const layer of text.backgrounds) {
    const color = parseColor(layer.value);
    if (!color) return null;
    content = over(content, color);
    background = over(background, color);
    content.a *= layer.opacity;
    background.a *= layer.opacity;
  }
  const canvas: Rgba = { r: 255, g: 255, b: 255, a: 1 };
  return contrastRatio(composite(content, canvas), composite(background, canvas));
}

function collectSnapshot(referenceTokens: string | null): Snapshot {
  const SKIP = "script, style, noscript, template, head";
  const visible = (element: Element) =>
    element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && element.getClientRects().length > 0;
  const pathOf = (element: Element) => {
    const parts: string[] = [];
    for (let node: Element | null = element; node && parts.length < 3 && node !== document.body; node = node.parentElement) {
      let part = node.tagName.toLowerCase();
      if (node.id) part += `#${node.id}`;
      const component = node.getAttribute("data-component");
      if (component) part += `[data-component="${component}"]`;
      else if (node.classList.length) part += `.${[...node.classList].slice(0, 2).join(".")}`;
      parts.unshift(part);
    }
    return parts.join(" > ");
  };
  const ownText = (element: Element) =>
    [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  const backgroundsOf = (element: Element) => {
    const colors: { value: string; opacity: number }[] = [];
    let image = false;
    for (let node: Element | null = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") image = true;
      let opacity = 1;
      for (let parent: Element | null = node; parent; parent = parent.parentElement) opacity *= parseFloat(getComputedStyle(parent).opacity) || 0;
      colors.push({ value: style.backgroundColor, opacity: parseFloat(style.opacity) || 0 });
      const color = parseCssColor(style.backgroundColor);
      if (color && color.a >= 1 && opacity >= 1) break;
    }
    return { colors, image };
  };
  const radiusTooLarge = (element: Element, style: CSSStyleDeclaration) => {
    const dialog = element.matches("dialog, [data-component='dialog']");
    for (const corner of [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius]) {
      const first = corner.split(" ")[0] ?? "0";
      const value = parseFloat(first);
      if (first.endsWith("%") && value > 0) return first;
      if (value > 10 && !(value === 12 && dialog)) return first;
    }
    return undefined;
  };
  const isCode = (element: Element) => !!element.closest("code, pre, kbd, samp");
  const parseCssColor = (value: string): { r: number; g: number; b: number; a: number } | null => {
    const match = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(value);
    if (!match) return null;
    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: match[4] === undefined ? 1 : Number(match[4]) };
  };
  const rootStyle = getComputedStyle(document.documentElement);
  const elevationTokenNames = [
    "--elevation-edge", "--elevation-control", "--elevation-input", "--elevation-input-hover",
    "--elevation-floating", "--elevation-elements", "--elevation-primary", "--elevation-thumb",
    "--elevation-switch-off", "--elevation-switch-on", "--elevation-overlay",
    "--elevation-checkbox", "--elevation-checkbox-hover", "--elevation-checkbox-checked-hover",
  ];
  const textShadowTokenNames = ["--text-shadow-primary"];
  const layerTokenNames = [
    "--sheen", "--sheen-switch-off", "--sheen-switch-on", "--sheen-thumb",
    "--layer-hover", "--layer-pressed", "--layer-neutral", "--layer-primary-hover", "--layer-primary-pressed",
  ];
  const tokenNames = new Set<string>();
  const untrustedElevationTokens = new Set<string>();
  const untrustedLayerTokens = new Set<string>();
  let stylesVerified = true;
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;left:-10000px;width:1px;height:1px;visibility:hidden";
  document.body.append(probe);
  // Bundlers inline tokens.css into the page stylesheet. Canonicalize token
  // declarations through the browser so minified copies of the kit's tokens
  // match the reference file, while overrides with other values stay untrusted.
  const canonicalTokenValue = (name: string, value: string): string => {
    const trimmed = value.trim();
    probe.style.removeProperty("box-shadow");
    probe.style.removeProperty("text-shadow");
    probe.style.removeProperty("background-image");
    if (name.startsWith("--elevation-")) {
      probe.style.boxShadow = trimmed;
      return getComputedStyle(probe).boxShadow;
    }
    if (name.startsWith("--text-shadow-")) {
      probe.style.textShadow = trimmed;
      return getComputedStyle(probe).textShadow;
    }
    probe.style.backgroundImage = trimmed;
    return getComputedStyle(probe).backgroundImage;
  };
  const tokenDeclaration = /--((?:elevation|text-shadow|sheen|layer)(?:-[\w-]+)?)\s*:\s*([^;}]+)/g;
  const referenceValues = new Map<string, Set<string>>();
  for (const match of (referenceTokens ?? "").matchAll(tokenDeclaration)) {
    const name = `--${match[1]}`;
    const value = canonicalTokenValue(name, match[2] ?? "");
    if (!value || value === "none") continue;
    let values = referenceValues.get(name);
    if (!values) referenceValues.set(name, (values = new Set()));
    values.add(value);
  }
  const recordUntrustedDeclaration = (name: string, value: string) => {
    const canonical = canonicalTokenValue(name, value);
    if (canonical && canonical !== "none" && referenceValues.get(name)?.has(canonical)) return;
    if (name.startsWith("--elevation-") || name.startsWith("--text-shadow-")) untrustedElevationTokens.add(name);
    else untrustedLayerTokens.add(name);
  };
  const visitRules = (rules: CSSRuleList, trusted: boolean) => {
    for (const rule of [...rules]) {
      const text = rule.cssText;
      if (!trusted) {
        for (const match of text.matchAll(tokenDeclaration)) {
          recordUntrustedDeclaration(`--${match[1]}`, match[2] ?? "");
        }
      }
      for (const match of text.matchAll(/--(?:elevation|text-shadow|sheen|layer)(?:-[\w-]+)?/g)) {
        if (
          elevationTokenNames.includes(match[0]) ||
          textShadowTokenNames.includes(match[0]) ||
          layerTokenNames.includes(match[0])
        ) tokenNames.add(match[0]);
      }
      if ("cssRules" in rule) {
        const nested = (rule as CSSGroupingRule).cssRules;
        if (nested) visitRules(nested, trusted);
      }
    }
  };
  for (const sheet of [...document.styleSheets]) {
    try {
      if (sheet.cssRules) visitRules(sheet.cssRules, /\/tokens\.css(?:[?#]|$)/i.test(sheet.href ?? ""));
    } catch {
      // Cross-origin stylesheets cannot be inspected, so no computed effect can
      // be trusted until every stylesheet source is available.
      stylesVerified = false;
    }
  }
  const rootInline = document.documentElement.getAttribute("style") ?? "";
  for (const match of rootInline.matchAll(tokenDeclaration)) {
    recordUntrustedDeclaration(`--${match[1]}`, match[2] ?? "");
  }
  for (const name of [...elevationTokenNames, ...textShadowTokenNames, ...layerTokenNames]) tokenNames.add(name);
  const elevationValues = new Set<string>();
  const textShadowValues = new Set<string>();
  const layerValues = new Set<string>();
  for (const name of tokenNames) {
    if (!stylesVerified) continue;
    const raw = rootStyle.getPropertyValue(name).trim();
    if (!raw) continue;
    if (layerTokenNames.includes(name) && untrustedLayerTokens.has(name)) continue;
    probe.style.removeProperty("box-shadow");
    probe.style.removeProperty("text-shadow");
    probe.style.removeProperty("background-image");
    if (elevationTokenNames.includes(name)) {
      probe.style.setProperty("box-shadow", `var(${name})`);
      const elevation = getComputedStyle(probe).boxShadow;
      if (elevation !== "none") elevationValues.add(elevation);
    } else if (textShadowTokenNames.includes(name)) {
      probe.style.setProperty("text-shadow", `var(${name})`);
      const textShadow = getComputedStyle(probe).textShadow;
      if (textShadow !== "none") textShadowValues.add(textShadow);
    } else if (layerTokenNames.includes(name)) {
      probe.style.setProperty("background-image", `var(${name})`);
      const layer = getComputedStyle(probe).backgroundImage;
      if (layer !== "none" && layer.includes("gradient(")) layerValues.add(layer);
    }
  }
  probe.remove();
  const typeSizes = ["--text-sm", "--text-base", "--text-md", "--text-lg", "--text-xl"]
    .map((name) => parseFloat(rootStyle.getPropertyValue(name)))
    .filter((size) => Number.isFinite(size));
  const typeWeights = ["--weight-body", "--weight-label", "--weight-title"]
    .map((name) => parseFloat(rootStyle.getPropertyValue(name)))
    .filter((weight) => Number.isFinite(weight));
  const snapshot: Snapshot = {
    declaredMode: document.documentElement.getAttribute("data-ui-mode"),
    h1Count: [...document.querySelectorAll("h1")].filter(visible).length,
    sectionBands: document.querySelectorAll("main > section[data-section]").length,
    centered: [],
    primaries: [...document.querySelectorAll('[data-variant="primary"]')].filter(visible).map(pathOf),
    styleHits: [],
      texts: [],
    statCards: [],
    avatars: [],
    statusDotTags: [],
    clippedControls: [],
    elevationValues: [...elevationValues],
    textShadowValues: [...textShadowValues],
    layerValues: [...layerValues],
    typeSizes,
    modeTypeSizes: typeSizes.slice(0, 3),
    typeWeights,
    untrustedElevationTokens: [...untrustedElevationTokens],
    untrustedLayerTokens: [...untrustedLayerTokens],
  };
  const splitLayers = (value: string) => {
    const result: string[] = [];
    let depth = 0;
    let start = 0;
    for (let index = 0; index < value.length; index++) {
      if (value[index] === "(") depth++;
      if (value[index] === ")") depth--;
      if (value[index] === "," && depth === 0) {
        result.push(value.slice(start, index).trim());
        start = index + 1;
      }
    }
    result.push(value.slice(start).trim());
    return result;
  };
  // Tailwind composes shadow utilities with fully transparent placeholder
  // layers. They draw nothing, so ignore them on both sides of the comparison.
  const normalizeShadow = (value: string) =>
    splitLayers(value)
      .filter((layer) => {
        const color = /rgba?\([^)]*\)/.exec(layer);
        if (!color) return true;
        const alpha = /,\s*([\d.]+)\s*\)$/.exec(color[0]);
        if (!alpha || Number(alpha[1]) !== 0) return true;
        const rest = layer.replace(color[0], "").replace(/\binset\b/, "");
        const numbers = [...rest.matchAll(/-?\d*\.?\d+/g)].map((match) => Number(match[0]));
        return !(numbers.length === 4 && numbers.every((number) => number === 0));
      })
      .join(", ");
  const allowedElevations = new Set(snapshot.elevationValues.map(normalizeShadow));
  const allowedTextShadows = new Set(snapshot.textShadowValues.map(normalizeShadow));
  const allowedLayers = new Set(snapshot.layerValues);
  for (const element of document.body.querySelectorAll("*")) {
    if (element.closest(SKIP) || !visible(element)) continue;
    const style = getComputedStyle(element);
    const path = pathOf(element);
    const hit = (rule: RuleId, value: string) => snapshot.styleHits.push({ rule, path, value });
    if (style.backgroundImage.includes("gradient(") && splitLayers(style.backgroundImage).some((layer) => !allowedLayers.has(layer))) {
      hit("V1-gradients", style.backgroundImage);
    }
    if (style.backgroundClip === "text" || style.getPropertyValue("-webkit-background-clip") === "text") hit("V1-gradients", "background-clip: text");
    if (style.backdropFilter && style.backdropFilter !== "none") hit("V3-glass-blur", `backdrop-filter: ${style.backdropFilter}`);
    if (style.filter.includes("blur(")) hit("V3-glass-blur", `filter: ${style.filter}`);
    if (style.filter.includes("drop-shadow(")) hit("V4-shadows-glows", `filter: ${style.filter}`);
    if (style.boxShadow !== "none" && !allowedElevations.has(normalizeShadow(style.boxShadow))) hit("V4-shadows-glows", `box-shadow: ${style.boxShadow}`);
    if (style.textShadow !== "none" && !allowedTextShadows.has(normalizeShadow(style.textShadow))) hit("V4-shadows-glows", `text-shadow: ${style.textShadow}`);
    const radius = radiusTooLarge(element, style);
    if (radius) hit("V5-oversized-radius", `border-radius: ${radius}`);

    const disabled = element.matches(":disabled, [aria-disabled='true']") || !!element.closest(":disabled, [aria-disabled='true']");
    const text = ownText(element);
    const background = backgroundsOf(element);
    const base = {
      path,
      color: style.color,
      fontSize: parseFloat(style.fontSize),
      fontWeight: parseInt(style.fontWeight, 10),
      letterSpacing: parseFloat(style.letterSpacing) || 0,
      fontFamily: style.fontFamily,
      disabled,
      inCode: isCode(element),
    };
    if (text) snapshot.texts.push({ ...base, text, backgrounds: background.colors, hasImageBackground: background.image, attribute: false });
    for (const name of ["placeholder", "aria-label", "title", "alt"]) {
      const value = element.getAttribute(name);
      if (value) snapshot.texts.push({ ...base, text: value, backgrounds: [], hasImageBackground: false, attribute: true });
    }

    const rect = element.getBoundingClientRect();
    if (text.match(/^\p{L}{1,2}$/u) && rect.width <= 48 && rect.height <= 48) {
      const color = parseCssColor(style.backgroundColor);
      if (color && color.a >= 0.2 && Math.max(color.r, color.g, color.b) - Math.min(color.r, color.g, color.b) >= 24) {
        snapshot.avatars.push({ path, color: style.backgroundColor });
      }
    }
    const directChildren = [...element.children].filter(visible);
    const numberLike = (candidate: Element) =>
      /^[-+−]?[$€£¥₹]?\s?\d[\d,.\s]*\s?(?:%|[kKmMbB]|x)?$/u.test(ownText(candidate));
    if (
      directChildren.length >= 3 &&
      directChildren.filter((child) =>
        [child, ...child.querySelectorAll("*")].some((candidate) => visible(candidate) && numberLike(candidate) && parseFloat(getComputedStyle(candidate).fontSize) >= 24),
      ).length >= 3
    ) {
      snapshot.statCards.push(path);
    }
  }
  for (const tag of document.querySelectorAll('[data-component="tag"]')) {
    if (visible(tag) && tag.querySelector('[data-component="status-dot"], .dot')) {
      snapshot.statusDotTags.push(pathOf(tag));
    }
  }
  for (const control of document.querySelectorAll('[data-component="segmented"], [data-component="tabs"] [data-slot="list"]')) {
    if (!visible(control)) continue;
    const style = getComputedStyle(control);
    const outerRadius = parseFloat(style.borderTopLeftRadius) || 0;
    const rect = control.getBoundingClientRect();
    const parent = control.parentElement;
    if (parent && style.boxShadow !== "none" && !style.boxShadow.includes("inset")) {
      const ps = getComputedStyle(parent);
      const clips = /(?:hidden|auto|scroll|clip)/.test(ps.overflowX) || /(?:hidden|auto|scroll|clip)/.test(ps.overflowY);
      if (clips) {
        const pr = parent.getBoundingClientRect();
        if (rect.top <= pr.top + 0.5 || rect.bottom >= pr.bottom - 0.5) {
          snapshot.clippedControls.push({ path: pathOf(control), detail: "outer shadow clipped by scroll/overflow wrapper" });
        }
      }
    }
    const active = control.querySelector('[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"]');
    if (active && visible(active) && outerRadius > 0) {
      const ar = active.getBoundingClientRect();
      const inset = Math.min(ar.top - rect.top, ar.left - rect.left);
      const innerRadius = parseFloat(getComputedStyle(active).borderTopLeftRadius) || 0;
      if (inset >= 1 && innerRadius > outerRadius - inset + 1.5) {
        snapshot.clippedControls.push({
          path: pathOf(control),
          detail: `non-concentric radius: inner ${innerRadius}px inside outer ${outerRadius}px with ${inset.toFixed(1)}px inset`,
        });
      }
    }
  }
  for (const element of document.querySelectorAll("main, main h1, main h2, main h3, main h4, main p, main li, main dt, main dd, main blockquote, main figcaption")) {
    if (visible(element) && getComputedStyle(element).textAlign === "center") snapshot.centered.push({ path: pathOf(element), text: (element.textContent ?? "").trim().slice(0, 60) });
  }
  return snapshot;
}
