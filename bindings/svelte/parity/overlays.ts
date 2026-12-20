import { compile, compileModule } from "svelte/compiler";
import { render } from "svelte/server";
import type { Component } from "svelte";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types.ts";

const MENU_CASE = /^menu-(rest|highlighted)$/;

type BunRuntime = {
  plugin(options: {
    name: string;
    setup(build: {
      onLoad(
        options: { filter: RegExp },
        load: (args: { path: string }) => Promise<{ contents: string; loader: "js" }>,
      ): void;
    }): void;
  }): void;
  file(path: string): { text(): Promise<string> };
};

const bun = (globalThis as unknown as { Bun?: BunRuntime }).Bun;
if (!bun) throw new Error("The Svelte parity adapter needs Bun.");

bun.plugin({
  name: "anti-slop-svelte-server",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const source = await bun.file(args.path).text();
      const compiled = compile(source, { generate: "server", filename: args.path, dev: false });
      return { contents: compiled.js.code, loader: "js" };
    });
    build.onLoad({ filter: /\.svelte\.[jt]s$/ }, async (args) => {
      const source = await bun.file(args.path).text();
      const compiled = compileModule(source, { generate: "server", filename: args.path, dev: false });
      return { contents: compiled.js.code, loader: "js" };
    });
  },
});

let menuView: Component<{ highlighted?: boolean }> | undefined;

async function loadMenuView(): Promise<Component<{ highlighted?: boolean }>> {
  if (!menuView) {
    const url = new URL("../src/menu-view.svelte", import.meta.url).href;
    const module = (await import(url)) as { default: Component<{ highlighted?: boolean }> };
    menuView = module.default;
  }
  return menuView;
}

async function renderMenu(highlighted: boolean): Promise<BindingRender> {
  const { body } = render(await loadMenuView(), { props: { highlighted } });
  return { html: body, target: '[data-component="menu"]' };
}

const adapter: BindingCaseRenderer = {
  binding: "svelte",
  cases: ["menu-"],
  async render(caseName: string): Promise<BindingRender> {
    const match = MENU_CASE.exec(caseName);
    if (!match) throw new Error(`svelte adapter has no renderer for case "${caseName}"`);
    return renderMenu(match[1] === "highlighted");
  },
};

export default adapter;
