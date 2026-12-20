import vue from "@vitejs/plugin-vue";
import { createServer } from "vite";
import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types";

type MenuParts = {
  MenuView: Component;
  MenuViewItem: Component;
};

const MENU_CASE = /^menu-(rest|highlighted)$/;

let menuParts: Promise<MenuParts> | undefined;

function loadMenu(): Promise<MenuParts> {
  menuParts ??= loadMenuParts();
  return menuParts;
}

async function loadMenuParts(): Promise<MenuParts> {
  const root = decodeURIComponent(new URL("../", import.meta.url).pathname);
  const server = await createServer({
    root,
    plugins: [vue()],
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    return (await server.ssrLoadModule("/src/menu.vue")) as MenuParts;
  } finally {
    await server.close();
  }
}

async function render(caseName: string): Promise<BindingRender> {
  const match = MENU_CASE.exec(caseName);
  if (!match) throw new Error(`vue adapter has no renderer for case "${caseName}"`);
  const { MenuView, MenuViewItem } = await loadMenu();
  const app = createSSRApp({
    render: () =>
      h(MenuView, null, {
        default: () => [
          h(
            MenuViewItem,
            { selected: true, highlighted: match[1] === "highlighted" },
            { default: () => "Open" },
          ),
          h(MenuViewItem, null, { default: () => "Matched" }),
        ],
      }),
  });
  const html = await renderToString(app);
  return { html, target: '[data-component="menu"]' };
}

const adapter: BindingCaseRenderer = {
  binding: "vue",
  cases: ["menu-"],
  render,
};

export default adapter;
