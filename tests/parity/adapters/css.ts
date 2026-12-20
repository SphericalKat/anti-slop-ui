import type { BindingCaseRenderer, BindingRender } from "../types.ts";

const ICON = `<svg data-slot="icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m4 8 4-4m-4 4 4 4M4 8h8"/></svg>`;
const CHECK = `<svg class="checkbox-v2-icon checkbox-v2-icon--check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>`;
const MENU_CHECK = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>`;

const SELECT_CHEVRON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11 9.5L8 6.5L5 9.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const BUTTON = /^button-(primary|secondary|ghost|danger)-(sm|md|lg)-(rest|hover|active)$/;
const INPUT = /^input-(rest|hover|focus)$/;
const SWITCH = /^switch-(on|off)-(rest|hover)$/;
const SELECT = /^select-(base|inline)-(rest|hover|focus|invalid|disabled)$/;
const MENU = /^menu-(rest|highlighted)$/;
const ICON_BUTTON = /^icon-button-(neutral|ghost|ghost-muted)-(small|normal|large)-(rest|hover|pressed)$/;
const CHECKBOX = /^checkbox-(checked|unchecked)-(rest|hover|focus|disabled)$/;

function button(variant: string, size: string): BindingRender {
  return {
    html: `<button id=t data-component="button" data-variant="${variant}" data-size="${size}">Approve 212</button>`,
    target: "#t",
  };
}

function input(): BindingRender {
  return { html: `<input id=t data-component="input" value="Northwind Freight" style="width:280px">`, target: "#t", focus: "#t" };
}

function switchControl(on: boolean): BindingRender {
  return {
    html: `<label data-component="switch"><input type=checkbox role=switch data-slot="switch-input" ${on ? "checked" : ""}><span id=t data-slot="switch-control"><span data-slot="switch-thumb"></span></span></label>`,
    target: "#t",
  };
}

function select(appearance: string, state: string): BindingRender {
  const invalid = state === "invalid" ? "data-invalid" : "";
  const disabled = state === "disabled" ? "data-disabled" : "";
  return {
    html: `<button id=t data-component="select" data-appearance="${appearance}" ${invalid} ${disabled}><span data-slot="select-value"><span data-slot="select-value-text">Northwind</span></span><span data-slot="select-chevron" aria-hidden="true">${SELECT_CHEVRON}</span></button>`,
    target: "#t",
    focus: "#t",
  };
}

function menu(highlighted: boolean): BindingRender {
  return {
    html: `<div id=t data-component="menu" data-slot="select-content"><div data-slot="select-listbox"><div data-component="menu-item" ${highlighted ? "data-highlighted" : ""}><div data-slot="menu-item-content">Open</div><span data-slot="menu-item-indicator" data-checked>${MENU_CHECK}</span></div><div data-component="menu-item"><div data-slot="menu-item-content">Matched</div><span data-slot="menu-item-indicator">${MENU_CHECK}</span></div></div></div>`,
    target: "#t",
  };
}

function iconButton(variant: string, size: string, state: string): BindingRender {
  const kitVariant = variant === "neutral" ? "secondary" : variant === "ghost-muted" ? "muted" : "ghost";
  const kitSize = size === "small" ? "sm" : size === "large" ? "lg" : "md";
  return {
    html: `<button id=t data-component="icon-button" data-variant="${kitVariant}" data-size="${kitSize}" data-state="${state}">${ICON}</button>`,
    target: "#t",
  };
}

function checkbox(checked: boolean, state: string): BindingRender {
  return {
    html: `<label id=t data-component="checkbox" ${checked ? "data-checked" : ""}><input type=checkbox ${checked ? "checked" : ""} ${state === "disabled" ? "disabled" : ""}><span data-slot="checkbox-control"><span data-slot="checkbox-indicator">${CHECK}</span></span><span>Match exact amounts</span></label>`,
    target: "#t",
    focus: "input",
  };
}

function render(caseName: string): BindingRender {
  const buttonMatch = BUTTON.exec(caseName);
  if (buttonMatch) return button(buttonMatch[1]!, buttonMatch[2]!);
  const inputMatch = INPUT.exec(caseName);
  if (inputMatch) return input();
  const switchMatch = SWITCH.exec(caseName);
  if (switchMatch) return switchControl(switchMatch[1] === "on");
  const selectMatch = SELECT.exec(caseName);
  if (selectMatch) return select(selectMatch[1]!, selectMatch[2]!);
  const menuMatch = MENU.exec(caseName);
  if (menuMatch) return menu(menuMatch[1] === "highlighted");
  const iconButtonMatch = ICON_BUTTON.exec(caseName);
  if (iconButtonMatch) return iconButton(iconButtonMatch[1]!, iconButtonMatch[2]!, iconButtonMatch[3]!);
  const checkboxMatch = CHECKBOX.exec(caseName);
  if (checkboxMatch) return checkbox(checkboxMatch[1] === "checked", checkboxMatch[2]!);
  throw new Error(`css adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "css",
  cases: ["button-", "input-", "switch-", "select-", "menu-", "icon-button-", "checkbox-"],
  render,
};

export default adapter;
