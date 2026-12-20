import { readFileSync } from "node:fs";
import { plugin } from "bun";
import { createRawSnippet } from "svelte";
import { compile } from "svelte/compiler";
import { render } from "svelte/server";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types.ts";

plugin({
  name: "svelte-server-components",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, (args) => {
      const source = readFileSync(args.path, "utf8");
      const { js } = compile(source, { generate: "server", filename: args.path });
      return { contents: js.code, loader: "js" };
    });
  },
});

const { default: Button } = await import("../src/button.svelte");
const { default: IconButton } = await import("../src/icon-button.svelte");

const ICON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m4 8 4-4m-4 4 4 4M4 8h8"/></svg>`;

const BUTTON = /^button-(primary|secondary|ghost|danger)-(sm|md|lg)-(rest|hover|active)$/;
const ICON_BUTTON = /^icon-button-(neutral|ghost|ghost-muted)-(small|normal|large)-(rest|hover|pressed)$/;

const ICON_VARIANTS = { neutral: "secondary", ghost: "ghost", "ghost-muted": "muted" } as const;
const ICON_SIZES = { small: "sm", normal: "md", large: "lg" } as const;

function raw(html: string) {
  return createRawSnippet(() => ({ render: () => html }));
}

function button(variant: "primary" | "secondary" | "ghost" | "danger", size: "sm" | "md" | "lg"): BindingRender {
  const { body } = render(Button, { props: { variant, size, children: raw("Approve 212") } });
  return { html: body, target: `[data-component="button"]` };
}

function iconButton(
  variant: keyof typeof ICON_VARIANTS,
  size: keyof typeof ICON_SIZES,
  state: "rest" | "hover" | "pressed",
): BindingRender {
  const stateAttrs: Record<string, string> = state === "pressed" ? { "data-state": "pressed" } : {};
  const { body } = render(IconButton, {
    props: {
      variant: ICON_VARIANTS[variant],
      size: ICON_SIZES[size],
      label: "More",
      children: raw(ICON),
      ...stateAttrs,
    },
  });
  return { html: body, target: `[data-component="icon-button"]` };
}

function renderCase(caseName: string): BindingRender {
  const buttonMatch = BUTTON.exec(caseName);
  if (buttonMatch) return button(buttonMatch[1] as "primary", buttonMatch[2] as "sm");
  const iconMatch = ICON_BUTTON.exec(caseName);
  if (iconMatch) {
    return iconButton(iconMatch[1] as keyof typeof ICON_VARIANTS, iconMatch[2] as keyof typeof ICON_SIZES, iconMatch[3] as "rest");
  }
  throw new Error(`svelte actions adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "svelte",
  cases: ["button-", "icon-button-"],
  render: renderCase,
};

export default adapter;
