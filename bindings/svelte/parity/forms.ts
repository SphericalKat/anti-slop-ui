import { compile, compileModule } from "svelte/compiler";
import { render } from "svelte/server";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types.ts";

// The package tsconfig does not load Bun's ambient types, so declare the two globals this adapter uses.
declare const Bun: {
  plugin(spec: {
    name: string;
    setup(build: {
      onLoad(
        options: { filter: RegExp },
        callback: (args: { path: string }) => Promise<{ contents: string; loader: "js" }>,
      ): void;
    }): void;
  }): void;
  file(path: string): { text(): Promise<string> };
};

Bun.plugin({
  name: "anti-slop-svelte-server",
  setup(build) {
    build.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const source = await Bun.file(args.path).text();
      const compiled = compile(source, { generate: "server", filename: args.path });
      return { contents: compiled.js.code, loader: "js" };
    });
    build.onLoad({ filter: /\.svelte\.js$/ }, async (args) => {
      const source = await Bun.file(args.path).text();
      const compiled = compileModule(source, { generate: "server", filename: args.path });
      return { contents: compiled.js.code, loader: "js" };
    });
  },
});

const FormsCase = (await import("./forms.svelte")).default;

const TARGETS: { prefix: string; target: string }[] = [
  { prefix: "input-", target: '[data-component="input"]' },
  { prefix: "switch-", target: '[data-component="switch"] [data-slot="switch-control"]' },
  { prefix: "select-", target: '[data-component="select"]' },
  { prefix: "checkbox-", target: '[data-component="checkbox"]' },
];

const adapter: BindingCaseRenderer = {
  binding: "svelte",
  cases: TARGETS.map(({ prefix }) => prefix),
  render(caseName: string): BindingRender {
    const match = TARGETS.find(({ prefix }) => caseName.startsWith(prefix));
    if (!match) throw new Error(`svelte adapter has no renderer for case "${caseName}"`);
    const { body } = render(FormsCase, { props: { caseName } });
    return { html: body, target: match.target };
  },
};

export default adapter;
