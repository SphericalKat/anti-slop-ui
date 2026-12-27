// Static gate: scans source files for AI-slop UI patterns.
// Uses only node:fs and node:path so the bundled CLI also runs under Node.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

export const RULES = {
  "V1-gradients": {
    message: "Gradient outside an approved token layer",
    fix: "Use var(--sheen*) or var(--layer-*). Define the layer in tokens.css.",
  },
  "V2-raw-colors": {
    message: "Raw color value or stock Tailwind palette color",
    fix: "Use a semantic token from anti-slop/tokens.css, such as var(--ink), var(--surface), or var(--accent).",
  },
  "V3-glass-blur": {
    message: "Glass or blur effect",
    fix: "Use an opaque surface: background: var(--surface); border: 1px solid var(--border).",
  },
  "V4-shadows-glows": {
    message: "Shadow is not an elevation token",
    fix: "Use box-shadow: var(--elevation-*); or text-shadow: var(--text-shadow-*).",
  },
  "V5-oversized-radius": {
    message: "Radius above the 10px scale",
    fix: "Use the radius scale. Use var(--radius-xl) for sheets and popovers, and var(--radius-dialog) only for dialogs.",
  },
  "V6-decorative-icons-stock": {
    message: "Icon font, icon CDN, stock illustration, or placeholder image service",
    fix: "Inline the few SVG icons you need with fill=\"currentColor\". Show real product data or screenshots instead of stock art.",
  },
  "V7-emoji": {
    message: "Emoji in UI",
    fix: "Remove the emoji. Use a text label or a status badge.",
  },
  "V8-headline-slop": {
    message: "Uppercase eyebrow, pill above a heading, or multi-colored headline",
    fix: "Start the section with the heading itself, in one color (var(--ink)) and sentence case.",
  },
  "V11-motion-slop": {
    message: "Decorative motion: scroll reveal, pulse, or hover lift",
    fix: "Limit motion to color and background transitions of var(--duration-fast) for state feedback.",
  },
  "V12-focus-kill": {
    message: "Focus outline removed without a :focus-visible replacement",
    fix: "Keep the outline, or add :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }.",
  },
  "V13-status-dot-tag": {
    message: "Status dot inside a tag or pill",
    fix: "Remove the dot from the tag. Show status only when action is needed, using plain text or a plain tag.",
  },
  "V14-cyber-slop": {
    message: "Faux-terminal or cyberpunk separator in UI copy",
    fix: "Remove decorative //, >>, or bracketed status tokens. Use plain wording and standard typography.",
  },
  "C1-hype-copy": {
    message: "Hype word in UI copy",
    fix: "Say what the product does, with a concrete noun or a number.",
  },
  "C2-stock-frames": {
    message: "Generic call to action or stock marketing phrase",
    fix: "Name the action and its object, such as \"Upload a statement\" or \"Read the import guide\".",
  },
  "C4-exclamations": {
    message: "Exclamation mark in UI copy",
    fix: "End the sentence with a period.",
  },
  "C5-placeholders": {
    message: "Placeholder content",
    fix: "Use realistic product data and your own domain names.",
  },
  "C6-step-numbers": {
    message: "Standalone step counter",
    fix: "Use an ordered list or a plain heading instead of a zero-padded counter.",
  },
  "C7-meta-leakage": {
    message: "Design guideline or prompt wording leaked into visible UI copy",
    fix: "Remove meta-commentary about styling or constraints. Write concrete product copy only.",
  },
  // Rendered DOM gate only (src/lint-dom.ts)
  "D1-single-h1": {
    message: "Page must have exactly one visible <h1>",
    fix: "Keep one <h1> that names the page. Use <h2> for section headings.",
  },
  "D2-start-aligned": {
    message: "Centered copy in <main>",
    fix: "Remove text-align: center. Start-align headings and paragraphs.",
  },
  "D3-section-bands": {
    message: "Landing <main> must hold 1 to 5 <section data-section> bands",
    fix: "Group the page into 1-5 <section data-section=\"name\"> children of <main>.",
  },
  "D4-primary-ctas": {
    message: "More than 2 visible primary buttons",
    fix: "Keep one primary action per view, two at most. Make the rest data-variant=\"secondary\".",
  },
  "D5-contrast": {
    message: "Text contrast below WCAG 2.2 AA",
    fix: "Use var(--ink) or var(--ink-muted) on surface tokens. Normal text needs 4.5:1, large text 3:1.",
  },
  "D6-mono-decoration": {
    message: "Monospace text outside a code context",
    fix: "Use var(--font-sans) with tabular numbers for IDs, amounts, and dates. Reserve mono for code.",
  },
  "D7-stat-cards": {
    message: "Stat-card layout with oversized number tiles",
    fix: "State key numbers in a sentence or in the table they summarize.",
  },
  "D8-type-scale": {
    message: "Text falls outside the mode type scale",
    fix: "Use the mode's token sizes and the 440, 530, or 600 weights. Keep letter spacing at zero.",
  },
  "D9-letter-avatars": {
    message: "Chromatic letter avatar",
    fix: "Use a neutral tile with var(--tag) and var(--ink-muted), or use a real logo or photo.",
  },
  "D10-clipped-or-nonconcentric": {
    message: "Control shadow clipped by scroll wrapper or non-concentric nested radii",
    fix: "Give the control an inner border or pad the scroll wrapper, and set inner radius <= outer radius - inset.",
  },
} as const;

export type RuleId = keyof typeof RULES;

const ELEVATION_TOKEN_NAMES = [
  "--elevation-edge",
  "--elevation-control",
  "--elevation-input",
  "--elevation-input-hover",
  "--elevation-floating",
  "--elevation-elements",
  "--elevation-checkbox",
  "--elevation-checkbox-hover",
  "--elevation-checkbox-checked-hover",
  "--elevation-primary",
  "--elevation-thumb",
  "--elevation-switch-off",
  "--elevation-switch-on",
  "--elevation-overlay",
] as const;

const TEXT_SHADOW_TOKEN_NAMES = ["--text-shadow-primary"] as const;

// Tailwind shadow utilities generated into bindings/tailwind/theme.css map each
// elevation token to the same name without its prefix. tests/lint.test.ts pins
// these lists to the generated theme.
const THEME_SHADOWS = ELEVATION_TOKEN_NAMES.map((name) => name.slice("--elevation-".length));
const THEME_TEXT_SHADOWS = TEXT_SHADOW_TOKEN_NAMES.map((name) => name.slice("--text-shadow-".length));

const LAYER_TOKEN_NAMES = [
  "--sheen",
  "--sheen-switch-off",
  "--sheen-switch-on",
  "--sheen-thumb",
  "--layer-hover",
  "--layer-pressed",
  "--layer-neutral",
  "--layer-primary-hover",
  "--layer-primary-pressed",
] as const;

export type Finding = {
  file: string;
  line: number;
  column: number;
  rule: RuleId;
  /** The text that triggered the rule. */
  match: string;
};

export type CopyIssue = { rule: RuleId; index: number; match: string };

/** Lints files and directories. Directories are walked recursively. */
export function lintPaths(paths: string[]): { findings: Finding[]; filesScanned: number } {
  const files = paths.flatMap((p) => collectFiles(p));
  const findings = files.flatMap((file) => lintSource(file, readFileSync(file, "utf8")));
  return { findings, filesScanned: files.length };
}

/** Lints one file's source text. The file name selects the language and the tokens.css exemption. */
export function lintSource(file: string, source: string): Finding[] {
  const kind = kindOf(file);
  if (!kind) return [];
  const doc = analyze(file, source, kind);
  const raw: Omit<Finding, "file">[] = [];
  const report = (rule: RuleId, index: number, match: string) => {
    const { line, column } = doc.position(index);
    raw.push({ rule, line, column, match: match.trim().slice(0, 80) });
  };

  for (const check of CHECKS) {
    if (check.kinds && !check.kinds.includes(kind)) continue;
    for (const m of doc.code.matchAll(check.pattern)) {
      const index = m.index + (check.group ? m[0].indexOf(m[check.group]!) : 0);
      if (!check.accept || check.accept(m, doc, index)) report(check.rule, index, m[0]);
    }
  }
  for (const attr of doc.classAttrs) checkClassTokens(attr, report);
  if (kind === "css" || kind === "markup") checkUppercaseBlocks(doc, report);
  if (kind === "markup" || kind === "jsx") {
    for (const segment of copySegments(doc.code, kind)) {
      for (const issue of findCopyIssues(segment.text)) {
        report(issue.rule, segment.offsetOf(issue.index), issue.match);
      }
    }
  }

  const seen = new Set<string>();
  return raw
    .sort((a, b) => a.line - b.line || a.column - b.column)
    .filter((f) => {
      const key = `${f.line}:${f.rule}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((f) => ({ file, ...f }));
}

/** Copy rules (C1, C2, C4, C5, V7) for one piece of visible text. Shared with the DOM gate. */
export function findCopyIssues(text: string): CopyIssue[] {
  const issues: CopyIssue[] = [];
  const add = (rule: RuleId, re: RegExp) => {
    for (const m of text.matchAll(re)) issues.push({ rule, index: m.index, match: m[0] });
  };
  add("C1-hype-copy", HYPE);
  add("C2-stock-frames", STOCK_FRAMES);
  const bare = text.trim().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
  if (GENERIC_CTA.test(bare)) issues.push({ rule: "C2-stock-frames", index: text.indexOf(bare), match: bare });
  add("C4-exclamations", /!(?!=)/g);
  add("C5-placeholders", PLACEHOLDERS);
  const stepCounter = /^(?:0\d(?:\s*\/\s*0\d)?|step\s+0\d)$/i.exec(text.trim());
  if (stepCounter) issues.push({ rule: "C6-step-numbers", index: text.indexOf(stepCounter[0]), match: stepCounter[0] });
  add("C7-meta-leakage", META_LEAKAGE);
  add("V14-cyber-slop", CYBER_SLOP);
  add("V7-emoji", EMOJI);
  return issues;
}

// ---------------------------------------------------------------------------
// Files

type Kind = "css" | "markup" | "jsx" | "script";

const KINDS: Record<string, Kind> = {
  ".css": "css", ".scss": "css", ".sass": "css", ".less": "css",
  ".html": "markup", ".htm": "markup", ".vue": "markup", ".svelte": "markup", ".astro": "markup",
  ".jsx": "jsx", ".tsx": "jsx",
  ".js": "script", ".mjs": "script", ".cjs": "script", ".ts": "script", ".mts": "script", ".cts": "script",
};

const IGNORED_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", ".output",
  ".turbo", ".vercel", "coverage", "vendor",
]);

function kindOf(file: string): Kind | undefined {
  const name = basename(file);
  if (name === "anti-slop.mjs" || /\.min\.[a-z]+$/.test(name) || name.endsWith(".d.ts")) return undefined;
  return KINDS[extname(name).toLowerCase()];
}

function collectFiles(path: string): string[] {
  const stat = statSync(path);
  if (stat.isFile()) return kindOf(path) ? [path] : [];
  if (!stat.isDirectory()) return [];
  return readdirSync(path, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      if (entry.isDirectory()) return IGNORED_DIRS.has(entry.name) ? [] : collectFiles(join(path, entry.name));
      return entry.isFile() && kindOf(entry.name) ? [join(path, entry.name)] : [];
    });
}

// ---------------------------------------------------------------------------
// Document analysis: comment blanking, CSS selector context, class attributes

type Doc = {
  kind: Kind;
  isTokens: boolean;
  /** Generated Tailwind theme: maps token names to var(--token) inside @theme. */
  isTheme: boolean;
  /** Source with comments replaced by spaces. Offsets match the original source. */
  code: string;
  rawLine(index: number): string;
  position(index: number): { line: number; column: number };
  /** Enclosing CSS selector at an offset, or null outside CSS. */
  selectorAt(index: number): string | null;
  inCss(index: number): boolean;
  classAttrs: { value: string; offset: number }[];
};

function analyze(file: string, source: string, kind: Kind): Doc {
  const code = blankComments(source, kind);
  const lineStarts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === "\n") lineStarts.push(i + 1);
  const lineIndex = (index: number) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid]! <= index) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };

  const regions = cssRegions(code, kind);
  const events = selectorEvents(code, regions);
  const selectorAt = (index: number) => {
    let found: string | null = null;
    for (const e of events) {
      if (e.offset > index) break;
      found = e.selector;
    }
    return found;
  };

  return {
    kind,
    isTokens: basename(file) === "tokens.css",
    isTheme: /(?:^|\/)bindings\/tailwind\/theme\.css$/.test(file.replaceAll("\\", "/")),
    code,
    rawLine: (index) => {
      const i = lineIndex(index);
      return source.slice(lineStarts[i], (lineStarts[i + 1] ?? source.length + 1) - 1);
    },
    position: (index) => {
      const i = lineIndex(index);
      return { line: i + 1, column: index - lineStarts[i]! + 1 };
    },
    selectorAt,
    inCss: (index) => regions.some(([s, e]) => index >= s && index < e),
    classAttrs: [...code.matchAll(CLASS_ATTR)].map((m) => {
      const value = m[1] ?? m[2] ?? m[3] ?? m[4] ?? "";
      return { value, offset: m.index + m[0].lastIndexOf(value) };
    }),
  };
}

const CLASS_ATTR =
  /\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`]\s*\})|\b(?:cn|clsx|classNames|classnames|cva|twMerge|tw)\(\s*["'`]([^"'`]*)["'`]/g;

function blankComments(source: string, kind: Kind): string {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  let code = source.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (kind === "markup") code = code.replace(/<!--[\s\S]*?-->/g, blank);
  if (kind === "script" || kind === "jsx") code = code.replace(/^[ \t]*\/\/.*$/gm, blank);
  if (kind === "markup" || kind === "jsx") {
    // Code samples shown to readers are content, not styling.
    code = code.replace(
      /(<(pre|code|kbd|samp)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi,
      (_all, open: string, _tag: string, inner: string, close: string) => open + blank(inner) + close,
    );
  }
  return code;
}

function cssRegions(code: string, kind: Kind): [number, number][] {
  if (kind === "css") return [[0, code.length]];
  if (kind !== "markup") return [];
  return [...code.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/gi)].map((m) => {
    const start = m.index + m[1]!.length;
    return [start, start + m[2]!.length];
  });
}

/** Walks CSS braces and records the effective selector at each offset where it changes. */
function selectorEvents(code: string, regions: [number, number][]) {
  const events: { offset: number; selector: string | null }[] = [];
  for (const [start, end] of regions) {
    const stack: string[] = [];
    let segmentStart = start;
    const current = () => stack.filter((s) => !s.startsWith("@")).join(" ") || null;
    for (let i = start; i < end; i++) {
      const ch = code[i];
      if (ch === "{") {
        stack.push(code.slice(segmentStart, i).trim());
        events.push({ offset: i, selector: current() });
        segmentStart = i + 1;
      } else if (ch === "}") {
        stack.pop();
        events.push({ offset: i, selector: current() });
        segmentStart = i + 1;
      } else if (ch === ";") {
        segmentStart = i + 1;
      }
    }
    events.push({ offset: end, selector: null });
  }
  return events.sort((a, b) => a.offset - b.offset);
}

// ---------------------------------------------------------------------------
// Pattern checks

type Check = {
  rule: RuleId;
  pattern: RegExp;
  kinds?: Kind[];
  /** Capture group whose position is reported instead of the match start. */
  group?: number;
  accept?: (m: RegExpMatchArray, doc: Doc, index: number) => boolean;
};

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const NAMED_COLORS =
  "white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|indigo|violet|cyan|magenta|teal|navy|gold|silver|maroon|lime|aqua|fuchsia|crimson|coral|salmon|tomato|orchid|plum|lavender|beige|ivory|khaki|turquoise|tan|brown|olive|whitesmoke|ghostwhite|snow|slategray|slategrey|darkgray|darkgrey|lightgray|lightgrey|gainsboro";
const MARKUP: Kind[] = ["markup", "jsx"];
const notTokens = (_m: RegExpMatchArray, doc: Doc) => !doc.isTokens;
const OVERLAY = /dialog|toast|menu|popover|tooltip/i;

const CHECKS: Check[] = [
  // V1: gradients, gradient text, decorative SVG filters
  {
    rule: "V1-gradients",
    pattern: /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/gi,
    accept: (_m, doc, index) => !doc.isTokens || !isAllowedTokenGradient(doc, index),
  },
  {
    rule: "V1-gradients",
    pattern: /var\(\s*--(?:sheen|layer)-[\w-]+\s*(?:,[^)]*)?\)/gi,
    accept: (m) => !LAYER_TOKEN_NAMES.includes((m[0].match(/--[\w-]+/)?.[0] ?? "") as never),
  },
  { rule: "V1-gradients", pattern: /(?<![\w-])bg-(?:gradient|linear|radial|conic)(?=[-\s"'`\]]|$)/gm },
  {
    rule: "V1-gradients",
    pattern: new RegExp(`(?<![\\w-])(?:from|via|to)-(?:(?:${PALETTE})-\\d{2,3}|white|black|transparent|\\[)`, "g"),
  },
  { rule: "V1-gradients", pattern: /(?<![\w-])bg-clip-text(?![\w-])|background-clip\s*:\s*text|[Bb]ackgroundClip\s*:\s*["'`]text/g },
  { rule: "V1-gradients", pattern: /<(?:linearGradient|radialGradient|feTurbulence|feGaussianBlur|feDisplacementMap)\b/g },

  // V2: raw colors outside tokens.css
  {
    rule: "V2-raw-colors",
    pattern: /(?<![\w&#-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g,
    accept: (_m, doc, index) => !doc.isTokens && isColorHex(doc, index),
  },
  {
    rule: "V2-raw-colors",
    pattern: /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|(?<![\w-])color\(\s*(?:srgb|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz)/g,
    accept: notTokens,
  },
  {
    rule: "V2-raw-colors",
    pattern: new RegExp(
      `(?<![\\w-])(?:color|background(?:-color)?|border(?:-(?:top|right|bottom|left))?(?:-color)?|outline-color|fill|stroke|stop-color|caret-color|accent-color|text-decoration-color)\\s*:\\s*[^;{}\\n"]*?(?<![\\w-])(?:${NAMED_COLORS})(?![\\w-])` +
        `|(?<![\\w-])(?:fill|stroke|stop-color|color|bgcolor)\\s*=\\s*["'](?:${NAMED_COLORS})["']` +
        `|\\b(?:color|background(?:Color)?|borderColor|fill|stroke)\\s*:\\s*["'](?:${NAMED_COLORS})["']`,
      "gi",
    ),
    accept: notTokens,
  },
  {
    rule: "V2-raw-colors",
    pattern: new RegExp(
      `(?<![\\w-])(?:bg|text|border(?:-[trblxyse])?|ring(?:-offset)?|fill|stroke|from|via|to|divide|outline|decoration|shadow|accent|caret|placeholder)-(?:(?:${PALETTE})-(?:50|[1-9]00|950)|white|black)(?:\\/\\d{1,3})?(?![\\w-])` +
        `|(?<![\\w-])[a-z]+(?:-[a-z]+)*-\\[(?:#|rgba?\\(|hsla?\\(|oklch\\()[^\\]]*\\]`,
      "g",
    ),
  },

  // V3: glass and blur
  {
    rule: "V3-glass-blur",
    pattern: /backdrop-filter\s*:\s*(?!none)|\bbackdropFilter\s*:\s*["'`](?!none)|(?<![\w-])filter\s*:\s*[^;{}\n]*blur\(|\bfilter\s*:\s*["'`][^"'`]*blur\(/gi,
  },
  {
    rule: "V3-glass-blur",
    pattern: /(?<![\w-])backdrop-(?:blur|brightness|contrast|grayscale|hue-rotate|invert|opacity|saturate|sepia)(?![\w])|(?<![\w-])blur-(?:xs|sm|md|lg|xl|2xl|3xl|\[[^\]]+\])(?![\w-])/g,
  },

  // V4: shadows and glows
  {
    rule: "V4-shadows-glows",
    pattern: /--(?:elevation|text-shadow)-[\w-]+\s*:/gi,
    accept: (_m, doc) => !doc.isTokens && !doc.isTheme,
  },
  {
    rule: "V4-shadows-glows",
    pattern: /(?<!\w)(?:box|text)-shadow\s*:\s*([^;{}\n"']*)/gi,
    accept: (m, doc) => !isAllowedShadow(m[1] ?? "", doc, m[0].toLowerCase().startsWith("text-shadow") ? "text" : "box"),
  },
  {
    rule: "V4-shadows-glows",
    pattern: /\b(?:boxShadow|textShadow)\s*:\s*["'`]([^"'`]*)["'`]/g,
    accept: (m, doc) => !isAllowedShadow(m[1] ?? "", doc, m[0].toLowerCase().startsWith("textshadow") ? "text" : "box"),
  },
  { rule: "V4-shadows-glows", pattern: /(?<![\w-])filter\s*:\s*[^;{}\n]*drop-shadow\(/gi },
  {
    rule: "V4-shadows-glows",
    pattern: /(?<![\w-])(drop-|text-)?shadow-([\w-]+|\[[^\]]+\])/g,
    accept: (m) => {
      const prefix = m[1] ?? "";
      const name = m[2] ?? "";
      if (prefix === "drop-") return true;
      const allowed = prefix === "text-" ? THEME_TEXT_SHADOWS : THEME_SHADOWS;
      return !allowed.includes(name);
    },
  },

  // V5: radius above 8px (12px allowed on dialogs)
  {
    rule: "V5-oversized-radius",
    pattern: /(?<![\w-])border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius\s*:\s*([^;{}\n"']+)/gi,
    accept: (m, doc, index) => isOversizedRadius(m[1] ?? "", doc, index),
  },
  {
    rule: "V5-oversized-radius",
    pattern: /\bborder(?:Top|Bottom|Start|End)?(?:Left|Right|Start|End)?Radius\s*:\s*["'`]?([^,;}\n"'`]+)/g,
    accept: (m, doc, index) => isOversizedRadius(m[1] ?? "", doc, index),
  },
  {
    rule: "V5-oversized-radius",
    pattern: /(--[\w-]*radius[\w-]*)\s*:\s*([^;{}\n]+)/gi,
    accept: (m) => {
      const px = radiusPx(m[2] ?? "");
      return px > 10 && !(px === 12 && /dialog/i.test(m[1] ?? ""));
    },
  },
  {
    rule: "V5-oversized-radius",
    pattern: /(?<![\w-])rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?-(?:2xl|3xl|4xl|full)(?![\w-])/g,
  },
  {
    rule: "V5-oversized-radius",
    pattern: /(?<![\w-])rounded(?:-[a-z]{1,2})?-\[([^\]]+)\]/g,
    accept: (m) => radiusPx(m[1] ?? "") > 8,
  },

  // V6: icon fonts, icon CDNs, stock art, placeholder images
  {
    rule: "V6-decorative-icons-stock",
    pattern:
      /font-?awesome|(?<![\w-])fa-(?:solid|regular|light|thin|duotone|brands|sharp)(?![\w-])|(?<![\w-])fa[srlbdt]?\s+fa-[a-z0-9-]+|unpkg\.com\/lucide|cdn\.jsdelivr\.net\/npm\/lucide|data-lucide\s*=|lucide\.createIcons|undraw|storyset|unsplash\.com|placeholder\.com|placehold\.(?:co|it)|picsum\.photos|dummyimage\.com|logoipsum|ionicons|boxicons|remixicon|flaticon|freepik|lordicon|fonts\.googleapis\.com\/(?:icon|css2\?family=Material\+(?:Icons|Symbols))|cdn\.jsdelivr\.net\/npm\/bootstrap-icons/gi,
  },

  // V7: emoji anywhere in UI source
  { rule: "V7-emoji", pattern: /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu },

  // V8: eyebrows, pills above headings, multi-colored headlines
  {
    rule: "V8-headline-slop",
    pattern: /\b(?:class|className)\s*=\s*["'{`][^"'`>]*?(?<![\w-])(eyebrow|kicker)(?![\w-])/g,
    kinds: MARKUP,
    group: 1,
  },
  {
    rule: "V8-headline-slop",
    pattern:
      /<(span|div|p|a|small|strong)\b[^>]*(?:\b(?:class|className)\s*=\s*["'{`][^"'`]*(?<![\w-])(?:pill|badge|chip|tag|eyebrow|kicker|announcement)(?![\w-])|data-component\s*=\s*["']badge["'])[^>]*>[^<]*<\/\1>\s*<h[12]\b/gi,
    kinds: MARKUP,
  },
  {
    rule: "V8-headline-slop",
    pattern: /<(p|span|div|small|strong)\b[^>]*>\s*([A-Z][A-Z0-9&·/'’ :-]*[A-Z])\s*<\/\1>\s*<h[12]\b/g,
    kinds: MARKUP,
    accept: (m) => (m[2] ?? "").replace(/[^A-Z]/g, "").length >= 3,
  },
  {
    rule: "V8-headline-slop",
    pattern: new RegExp(
      `<h([1-3])\\b[^>]*>(?:(?!<\\/h[1-3]>)[^])*?(<(?:span|em|strong|mark|b|i)\\b[^>]*(?:\\b(?:class|className)\\s*=\\s*["'{\`][^"'\`]*(?<![\\w-])(?:text-(?:${PALETTE}|white|black|accent|brand|primary|secondary|highlight|transparent|\\[)|accent|highlight|gradient|brand|colou?r)|style\\s*=\\s*["'{][^"'}]*color))[^]*?<\\/h\\1>`,
      "gi",
    ),
    kinds: MARKUP,
    group: 2,
  },

  // V11: decorative motion
  {
    rule: "V11-motion-slop",
    pattern:
      /data-aos\s*=|\baos(?:\.min)?\.(?:js|css)\b|\bAOS\.init\b|unpkg\.com\/aos|\bgsap\b|\bScrollTrigger\b|greensock|\bScrollReveal\b|\bwow(?:\.min)?\.js\b|animate__animated|(?<![\w-])animate-(?:pulse|bounce|ping)(?![\w-])|(?<![\w-])(?:group-|peer-)?hover:-?(?:translate-[xy]|scale(?:-[xy])?|rotate|skew-[xy])-|\bwhileHover\s*=\s*\{\{[^}]*\b(?:scale|x|y|rotate)\s*:/gi,
  },
  {
    rule: "V11-motion-slop",
    pattern: /(?<![\w-])(transform|translate|scale|rotate)\s*:\s*([^;{}\n]*)/gi,
    accept: (m, doc, index) => {
      const value = (m[2] ?? "").trim();
      const selector = doc.selectorAt(index) ?? "";
      if (!selector.includes(":hover") || /^none\b/i.test(value)) return false;
      if (
        (m[1] ?? "").toLowerCase() === "transform" &&
        selector.includes('[data-component="switch"]') &&
        selector.includes('[data-slot="switch-thumb"]') &&
        /^translateX\(-?\d*\.?\d+px\)$/i.test(value)
      ) return false;
      return (m[1] ?? "").toLowerCase() !== "transform" || /translate|scale|rotate|skew|matrix/i.test(value);
    },
  },

  // V12: focus outline removed
  {
    rule: "V12-focus-kill",
    pattern: /(?<![\w-])outline(?:-style)?\s*:\s*(?:none|0)(?![\w.])|\boutline\s*:\s*["'`](?:none|0)["'`]/gi,
    accept: (_m, doc, index) => {
      const selector = doc.selectorAt(index) ?? "";
      if (selector.includes(":not(:focus-visible)")) return false;
      if (selector.includes(":focus-visible")) return true;
      return !hasRelatedFocusRing(doc, selector);
    },
  },

  // V13: status dot nested inside a tag/pill (must stay within the same tag element)
  {
    rule: "V13-status-dot-tag",
    pattern: /<([a-z][a-z0-9-]*)\b[^>]*\bdata-component\s*=\s*["']tag["'][^>]*>(?:(?!<\/\1>)[\s\S])*?\bdata-component\s*=\s*["']status-dot["'](?:(?!<\/\1>)[\s\S])*?<\/\1>/gi,
    kinds: MARKUP,
  },

  // C5 also covers attributes and URLs, not only visible copy
  { rule: "C5-placeholders", pattern: /\bexample\.(?:com|org|net)\b|\b[Ll]orem ipsum\b|\bAcme\b/g, kinds: MARKUP },
];

function isColorHex(doc: Doc, index: number): boolean {
  if (doc.inCss(index)) {
    // In a stylesheet, a hex inside a selector (before "{") is an ID, not a color.
    const rest = doc.code.slice(index).search(/[{};]/);
    return rest === -1 || doc.code[index + rest] !== "{";
  }
  const line = doc.rawLine(index);
  const column = doc.position(index).column - 1;
  const before = line.slice(0, column);
  if (/(?:href|src|to|action|id|for|name|key|ref|xlink:href)\s*=\s*["'{]?\s*$/i.test(before)) return false;
  if (/url\(\s*["']?$/.test(before)) return false;
  if (/(?:style|fill|stroke|stop-color|flood-color|color|bgcolor)\s*=\s*["'{][^"'>]*$/i.test(before)) return true;
  return /["'`:(,=]\s*$/.test(before);
}

function isAllowedShadow(value: string, doc: Doc, kind: "box" | "text"): boolean {
  const v = value.trim();
  if (/^(?:none|0|initial|unset|inherit|revert)\s*(?:!important)?$/i.test(v)) return true;
  const names = kind === "box" ? ELEVATION_TOKEN_NAMES : TEXT_SHADOW_TOKEN_NAMES;
  const tokenPattern = names.map((name) => name.slice(2).replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|");
  if (new RegExp(`^var\\(--(?:${tokenPattern})\\)(?:\\s*,\\s*var\\(--(?:${tokenPattern})\\))*\\s*(?:!important)?$`, "i").test(v)) return true;
  if (!doc.isTokens) return false;
  return tokenShadowIsNeutral(v);
}

function hasRelatedFocusRing(doc: Doc, selector: string): boolean {
  const tokens = [...selector.matchAll(/(?:\.[\w-]+|#[-\w]+|\[data-component\s*=\s*["'][^"']+["'])/g)].map((match) => match[0]);
  if (!tokens.length) return false;
  return tokens.some((token) => {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`${escaped}[^{}]*:(?:focus-visible|focus-within)[^{}]*\\{[^}]*\\b(?:outline|box-shadow)\\s*:\\s*(?!none|0\\s*[;}])`, "i").test(doc.code);
  });
}

function isOversizedRadius(value: string, doc: Doc, index: number): boolean {
  const px = radiusPx(value);
  if (px <= 8) return false;
  if (px === 10) return false;
  if (px !== 12) return true;
  const selector = doc.selectorAt(index);
  const context = selector ?? doc.rawLine(index);
  return !/dialog/i.test(context);
}

function isAllowedTokenGradient(doc: Doc, index: number): boolean {
  const start = Math.max(0, doc.code.lastIndexOf(";", index) + 1, doc.code.lastIndexOf("{", index) + 1);
  const end = doc.code.indexOf(";", index);
  const statement = doc.code.slice(start, end === -1 ? index + 300 : end);
  const declaration = /(--(?:sheen|layer)-?[\w-]*)\s*:/.exec(statement)?.[1];
  if (!declaration || !LAYER_TOKEN_NAMES.includes(declaration as never)) return false;
  const colors = statement.match(/#[0-9a-f]{3,8}\b|var\(--[\w-]+\)|\btransparent\b/gi) ?? [];
  return colors.every(
    (color) =>
      /^var\(--(?:control-fill|overlay-[\w-]+)\)$/i.test(color) ||
      /^transparent$/i.test(color) ||
      /^#(?:fff|ffffff|000|000000)(?:[0-9a-f]{2})?$/i.test(color),
  );
}

function tokenShadowIsNeutral(value: string): boolean {
  const colors = value.match(/#[0-9a-f]{3,8}\b|var\(--[\w-]+\)/gi) ?? [];
  return value.split(",").every((part) => {
    const numbers = [...part.matchAll(/(-?\d*\.?\d+)(?:px)?/g)].map((m) => Number(m[1]));
    const zeroOffset = (numbers[0] ?? 0) === 0 && (numbers[1] ?? 0) === 0;
    const noBlur = (numbers[2] ?? 0) === 0 && (numbers[3] ?? 0) === 0;
    const colored = colors.some(
      (color) =>
        /^var\(--accent-ring\)$/i.test(color) ||
        (!/^var\(--(?:overlay|elevation|text-shadow)/i.test(color) &&
          !/^#(?:0{3,6}|f{3,6})[0-9a-f]{0,2}$/i.test(color)),
    );
    return !colored || (zeroOffset && noBlur);
  });
}

const RADIUS_TOKENS: Record<string, number> = {
  "radius-0": 0, "radius-xs": 2, "radius-sm": 4, "radius-md": 6, "radius-lg": 8, "radius-xl": 10, "radius-dialog": 12,
};

/** Largest radius in a value, in px. Percentages and viewport units count as unbounded. */
function radiusPx(value: string): number {
  let max = 0;
  const literal = value.replace(/var\(\s*--([\w-]+)[^)]*\)/g, (_all, name: string) => {
    max = Math.max(max, RADIUS_TOKENS[name] ?? 0);
    return " ";
  });
  for (const m of literal.matchAll(/(-?\d*\.?\d+)(px|rem|em|%|vw|vh|vmin|vmax)?/g)) {
    const n = parseFloat(m[1]!);
    const unit = m[2] ?? "px";
    const px = unit === "px" ? n : unit === "rem" || unit === "em" ? n * 16 : n > 0 ? Infinity : 0;
    max = Math.max(max, px);
  }
  return max;
}

// ---------------------------------------------------------------------------
// Class-token checks: bare utilities that are too common as words to match anywhere

type Report = (rule: RuleId, index: number, match: string) => void;

function checkClassTokens(attr: { value: string; offset: number }, report: Report) {
  const tokens = [...attr.value.matchAll(/\S+/g)].map((m) => {
    const parts = m[0].split(":");
    return {
      index: attr.offset + m.index,
      text: m[0],
      variants: parts.slice(0, -1),
      base: (parts.at(-1) ?? "").replace(/^!?-?/, ""),
    };
  });
  const bases = new Set(tokens.map((t) => t.base));
  const hasFocusVisibleRing = tokens.some(
    (t) => t.variants.includes("focus-visible") && /^(?:ring|outline)(?!-none|-0|-hidden)/.test(t.base),
  );
  for (const t of tokens) {
    if (t.base === "shadow" || t.base === "drop-shadow") report("V4-shadows-glows", t.index, t.text);
    if (t.base === "blur") report("V3-glass-blur", t.index, t.text);
    if ((t.base === "outline-none" || t.base === "outline-0") && !hasFocusVisibleRing) {
      report("V12-focus-kill", t.index, t.text);
    }
    if (t.base === "uppercase" && [...bases].some((b) => /^tracking-(?:wide|wider|widest|\[)/.test(b))) {
      report("V8-headline-slop", t.index, attr.value);
    }
  }
}

/** V8: CSS blocks that combine uppercase with positive letter-spacing (eyebrow labels). */
function checkUppercaseBlocks(doc: Doc, report: Report) {
  for (const m of doc.code.matchAll(/\{([^{}]*)\}/g)) {
    if (!doc.inCss(m.index)) continue;
    const body = m[1] ?? "";
    const upper = /text-transform\s*:\s*uppercase/i.exec(body);
    if (upper && /letter-spacing\s*:\s*(?:0?\.\d*[1-9]|[1-9])/i.test(body)) {
      report("V8-headline-slop", m.index + 1 + upper.index, upper[0]);
    }
  }
}

// ---------------------------------------------------------------------------
// Copy extraction and copy rules

const HYPE =
  /\b(?:supercharg(?:e|ed|es|ing)|revolutioni[sz](?:e|ed|es|ing)|unlock(?:s|ed|ing)?|seamless(?:ly)?|effortless(?:ly)?|ai[- ]powered|next[- ]gen(?:eration)?|game[- ]chang(?:ing|er|ers)|10x|elevat(?:e|es|ed|ing)|empower(?:s|ed|ing|ment)?|unleash(?:es|ed|ing)?|cutting[- ]edge|state[- ]of[- ]the[- ]art|world[- ]class|best[- ]in[- ]class|blazing(?:ly)?[- ]fast|lightning[- ]fast|skyrocket(?:s|ed|ing)?|turbocharg(?:e|ed|es|ing)|reimagin(?:e|ed|es|ing)|disrupt(?:s|ed|ing|ive)?|synerg(?:y|ies)|all[- ]in[- ]one)\b/gi;

const STOCK_FRAMES =
  /\b(?:in today['’]?s (?:fast[- ]paced|digital|modern)|look no further|(?:to )?the next level|whether you['’]?re an? |say goodbye to|say hello to|trusted by (?:thousands|millions|teams|leading|the world)|the future of \w+|built for the future|join (?:thousands|millions)|loved by (?:thousands|millions|teams|developers)|it['’]?s not just an? |we['’]?ve got you covered|everything you need to)/gi;

const GENERIC_CTA =
  /^(?:get started(?: now| free| for free| today)?|learn more|book a demo|request a demo|schedule a demo|start for free|start free|try (?:it )?(?:for )?free|try it now|click here|read more|find out more|discover more|see more)$/i;

const PLACEHOLDERS =
  /\b[Ll]orem ipsum\b|\bdolor sit amet\b|\bAcme\b|\bexample\.(?:com|org|net)\b|\b(?:John|Jane) Doe\b|\bYour (?:Company|Logo)\b|\bCompany Name\b/g;

const META_LEAKAGE =
  /\b(?:no gradients|solid colors only|zero slop|anti[- ]slop(?!-ui)|no glassmorphism|wcag 2\.[0-2]|wcag aa|this is a mockup|minimalist design system)\b/gi;

const CYBER_SLOP =
  /(?:^|\s)\/\/(?=\s|$)|(?<![a-z0-9:])\/\/\s+[A-Z0-9]|(?:^|\s)>>\s+\S|\[(?:ONLINE|ACTIVE|LIVE|SYS|OK|0\d)\]/g;

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu;

type Segment = { text: string; offsetOf(index: number): number };

/** Visible text and user-facing attribute values from markup or JSX. */
function copySegments(code: string, kind: Kind): Segment[] {
  const blank = (s: string) => s.replace(/[^\n]/g, " ");
  const visible = code.replace(/<(script|style|code|pre|kbd|samp|svg|math)\b[^>]*>[\s\S]*?<\/\1>/gi, blank);
  const segments: Segment[] = [];
  const add = (raw: string, offset: number) => {
    let text = raw;
    if (kind === "jsx") {
      text = text.replace(/\{[^{}]*\}/g, blank);
      if (/[{}();=]|=>/.test(text)) return;
    }
    if (!/\p{L}|\p{N}|\p{Extended_Pictographic}|!/u.test(text)) return;
    // Entities never span lines, so decoding keeps line numbers intact.
    const decoded = decodeEntities(text);
    segments.push({
      text: decoded,
      offsetOf: (index) => {
        const lines = decoded.slice(0, index).split("\n");
        const rawLines = text.split("\n");
        const lineOffset = rawLines.slice(0, lines.length - 1).reduce((n, l) => n + l.length + 1, 0);
        return offset + lineOffset + Math.min(lines.at(-1)!.length, (rawLines[lines.length - 1] ?? "").length);
      },
    });
  };
  for (const m of visible.matchAll(/>([^<>]+)</g)) add(m[1]!, m.index + 1);
  for (const m of visible.matchAll(/\b(?:placeholder|title|alt|aria-label|label|value)\s*=\s*(["'])([^"']*)\1/gi)) {
    add(m[2]!, m.index + m[0].indexOf(m[2]!, m[0].indexOf(m[1]!)));
  }
  return segments;
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", excl: "!", rsquo: "’", lsquo: "‘" };
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return String.fromCodePoint(code);
    }
    return named[e.toLowerCase()] ?? all;
  });
}
