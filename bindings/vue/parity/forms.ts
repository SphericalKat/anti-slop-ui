import vue from "@vitejs/plugin-vue";
import { createServer, type ViteDevServer } from "vite";
import { createSSRApp, h, type Component, type VNodeChild } from "vue";
import { renderToString } from "vue/server-renderer";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types";

const ROOT = decodeURIComponent(new URL("../", import.meta.url).pathname);

const INPUT = /^input-(rest|hover|focus)$/;
const SWITCH = /^switch-(on|off)-(rest|hover)$/;
const SELECT = /^select-(base|inline)-(rest|hover|focus|invalid|disabled)$/;
const CHECKBOX = /^checkbox-(checked|unchecked)-(rest|hover|focus|disabled)$/;

type FormsModules = Record<"input" | "switch" | "select" | "checkbox", Record<string, Component>>;

let modulesPromise: Promise<FormsModules> | undefined;

// The dev server keeps handles open, so close it once every SFC is compiled.
function loadModules(): Promise<FormsModules> {
  modulesPromise ??= compileModules();
  return modulesPromise;
}

async function compileModules(): Promise<FormsModules> {
  const dev: ViteDevServer = await createServer({
    root: ROOT,
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true, watch: null },
    plugins: [vue()],
  });
  try {
    const [input, sw, select, checkbox] = await Promise.all(
      ["input", "switch", "select", "checkbox"].map(
        async (name) => (await dev.ssrLoadModule(`/src/${name}.vue`)) as Record<string, Component>,
      ),
    );
    return {
      input: input!,
      switch: sw!,
      select: select!,
      checkbox: checkbox!,
    };
  } finally {
    await dev.close();
  }
}

async function load(name: keyof FormsModules): Promise<Record<string, Component>> {
  return (await loadModules())[name];
}

async function render(
  component: Component,
  props: Record<string, unknown> = {},
  slots?: Record<string, () => VNodeChild>,
): Promise<string> {
  const app = createSSRApp({ render: () => h(component, props, slots) });
  return renderToString(app);
}

async function renderInput(): Promise<BindingRender> {
  const { default: Input } = await load("input");
  const html = await render(Input, { value: "Northwind Freight", style: "width:280px" });
  return { html, target: '[data-component="input"]' };
}

async function renderSwitch(on: boolean): Promise<BindingRender> {
  const { default: Switch } = await load("switch");
  const html = await render(Switch, { defaultChecked: on, "aria-label": "Match exact amounts" });
  return { html, target: '[data-component="switch"] [data-slot="switch-control"]' };
}

async function renderSelect(appearance: string, state: string): Promise<BindingRender> {
  const { default: Select, SelectTrigger, SelectContent, SelectItem } = await load("select");
  const html = await render(
    Select,
    { defaultValue: "northwind", disabled: state === "disabled" },
    {
      default: () => [
        h(SelectTrigger, {
          appearance,
          invalid: state === "invalid",
          "aria-label": "Vendor",
        }),
        h(SelectContent, null, {
          default: () => [
            h(SelectItem, { value: "northwind" }, { default: () => "Northwind" }),
            h(SelectItem, { value: "matched" }, { default: () => "Matched" }),
          ],
        }),
      ],
    },
  );
  return { html, target: '[data-component="select"]' };
}

async function renderCheckbox(checked: boolean, state: string): Promise<BindingRender> {
  const { default: Checkbox } = await load("checkbox");
  const html = await render(
    Checkbox,
    { defaultChecked: checked, disabled: state === "disabled" },
    { default: () => "Match exact amounts" },
  );
  return { html, target: '[data-component="checkbox"]' };
}

async function renderCase(caseName: string): Promise<BindingRender> {
  if (INPUT.test(caseName)) return renderInput();
  const switchMatch = SWITCH.exec(caseName);
  if (switchMatch) return renderSwitch(switchMatch[1] === "on");
  const selectMatch = SELECT.exec(caseName);
  if (selectMatch) return renderSelect(selectMatch[1]!, selectMatch[2]!);
  const checkboxMatch = CHECKBOX.exec(caseName);
  if (checkboxMatch) return renderCheckbox(checkboxMatch[1] === "checked", checkboxMatch[2]!);
  throw new Error(`vue forms adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "vue",
  cases: ["input-", "switch-", "select-", "checkbox-"],
  render: renderCase,
};

export default adapter;
