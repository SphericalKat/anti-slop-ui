import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import { createServer, type ViteDevServer } from "vite";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types.ts";

const BUTTON = /^button-(primary|secondary|ghost|danger)-(sm|md|lg)-(rest|hover|active)$/;
const ICON_BUTTON = /^icon-button-(neutral|ghost|ghost-muted)-(small|normal|large)-(rest|hover|pressed)$/;
const SAMPLE_ICON_PATH = "m4 8 4-4m-4 4 4 4M4 8h8";

let loading: Promise<Record<"button" | "icon-button", Component>> | undefined;

// The dev server keeps handles open, so close it once both SFCs are compiled.
function load(): Promise<Record<"button" | "icon-button", Component>> {
  loading ??= compile();
  return loading;
}

async function compile(): Promise<Record<"button" | "icon-button", Component>> {
  const server: ViteDevServer = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: false,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
    plugins: [vue()],
  });
  try {
    const button = (await server.ssrLoadModule("/src/button.vue")) as { default: Component };
    const iconButton = (await server.ssrLoadModule("/src/icon-button.vue")) as { default: Component };
    return { button: button.default, "icon-button": iconButton.default };
  } finally {
    await server.close();
  }
}

async function render(component: Component, props: Record<string, unknown>, slot: () => unknown): Promise<string> {
  const app = createSSRApp({ render: () => h(component, props, { default: slot }) });
  return renderToString(app);
}

function sampleIcon() {
  return h(
    "svg",
    {
      width: "16",
      height: "16",
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.2",
    },
    [h("path", { d: SAMPLE_ICON_PATH })],
  );
}

async function renderCase(caseName: string): Promise<BindingRender> {
  const button = BUTTON.exec(caseName);
  if (button) {
    const { button: component } = await load();
    const html = await render(component, { variant: button[1], size: button[2] }, () => "Approve 212");
    return { html, target: '[data-component="button"]' };
  }
  const iconButton = ICON_BUTTON.exec(caseName);
  if (iconButton) {
    const { "icon-button": component } = await load();
    const variant = iconButton[1] === "neutral" ? "secondary" : iconButton[1] === "ghost-muted" ? "muted" : "ghost";
    const size = iconButton[2] === "small" ? "sm" : iconButton[2] === "large" ? "lg" : "md";
    const props: Record<string, unknown> = { variant, size, label: "More" };
    if (iconButton[3] === "pressed") props["data-state"] = "pressed";
    const html = await render(component, props, sampleIcon);
    return { html, target: '[data-component="icon-button"]' };
  }
  throw new Error(`vue actions adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "vue",
  cases: ["button-", "icon-button-"],
  render: renderCase,
};

export default adapter;
