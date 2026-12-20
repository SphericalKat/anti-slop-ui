import { renderToStaticMarkup } from "react-dom/server";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types";
import { MenuView } from "../src/menu-view";

const MENU = /^menu-(rest|highlighted)$/;

function render(caseName: string): BindingRender {
  const match = MENU.exec(caseName);
  if (!match) throw new Error(`react overlays adapter has no renderer for case "${caseName}"`);
  return {
    html: renderToStaticMarkup(<MenuView highlighted={match[1] === "highlighted"} />),
    target: '[data-component="menu"]',
  };
}

const adapter: BindingCaseRenderer = {
  binding: "react",
  cases: ["menu-"],
  render,
};

export default adapter;
