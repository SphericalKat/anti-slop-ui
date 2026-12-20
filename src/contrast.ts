// WCAG 2.2 contrast math for CSS colors.

export type Rgba = { r: number; g: number; b: number; a: number };

export function contrastRatio(foreground: Rgba, background: Rgba): number {
  const fg = composite(foreground, background);
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(background);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Parses hex, rgb(), rgba(), and Chromium's color(srgb ...) serialization. */
export function parseColor(input: string): Rgba | null {
  const value = input.trim().toLowerCase();
  if (value === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  const hex = /^#([0-9a-f]{3,8})$/.exec(value)?.[1];
  if (hex) return parseHex(hex);
  const fn = /^rgba?\(([^)]*)\)$/.exec(value)?.[1];
  if (fn) return parseRgbFunction(fn);
  const srgb = /^color\(\s*srgb\s+([^)]*)\)$/.exec(value)?.[1];
  if (srgb) return parseSrgbFunction(srgb);
  return null;
}

/** Alpha-composites a color over an opaque backdrop. */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  const a = top.a;
  return {
    r: top.r * a + bottom.r * (1 - a),
    g: top.g * a + bottom.g * (1 - a),
    b: top.b * a + bottom.b * (1 - a),
    a: 1,
  };
}

function relativeLuminance({ r, g, b }: Rgba): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function parseHex(hex: string): Rgba | null {
  if (![3, 4, 6, 8].includes(hex.length)) return null;
  const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
  const byte = (i: number) => parseInt(full.slice(i, i + 2), 16);
  return { r: byte(0), g: byte(2), b: byte(4), a: full.length === 8 ? byte(6) / 255 : 1 };
}

function parseRgbFunction(body: string): Rgba | null {
  const [channels, slashAlpha] = body.split("/");
  const parts = (channels ?? "").split(/[\s,]+/).filter(Boolean);
  if (slashAlpha !== undefined) parts.push(slashAlpha.trim());
  if (parts.length < 3) return null;
  const channel = (p: string) => (p.endsWith("%") ? (parseFloat(p) / 100) * 255 : parseFloat(p));
  const alpha = (p: string | undefined) =>
    p === undefined ? 1 : p.endsWith("%") ? parseFloat(p) / 100 : parseFloat(p);
  const color = {
    r: channel(parts[0]!),
    g: channel(parts[1]!),
    b: channel(parts[2]!),
    a: alpha(parts[3]),
  };
  return Object.values(color).some(Number.isNaN) ? null : color;
}

function parseSrgbFunction(body: string): Rgba | null {
  const [channels, slashAlpha] = body.split("/");
  const parts = (channels ?? "").split(/\s+/).filter(Boolean);
  if (parts.length < 3) return null;
  const channel = (part: string) => {
    const value = parseFloat(part);
    return part.endsWith("%") ? (value / 100) * 255 : value * 255;
  };
  const alpha = slashAlpha === undefined ? 1 : parseFloat(slashAlpha.trim());
  const color = { r: channel(parts[0]!), g: channel(parts[1]!), b: channel(parts[2]!), a: alpha };
  return Object.values(color).some(Number.isNaN) ? null : color;
}
