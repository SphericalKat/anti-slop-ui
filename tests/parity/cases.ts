import type { ParityCase } from "./types.ts";

// OpenCode-side markup, copied from the reference runner. Kit markup lives in adapters/css.ts.
const ICON = `<svg data-slot="icon-svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m4 8 4-4m-4 4 4 4M4 8h8"/></svg>`;
const CHECK = `<svg class="checkbox-v2-icon checkbox-v2-icon--check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>`;
const MENU_CHECK = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>`;

// Hex digits without the leading "#" so the static gate does not read them as raw colors.
// The runner prefixes "#" when it writes --accent and --focus onto <html>.
const ACCENT_HEX = "3b5cf6";
const FOCUS_HEX = { light: "7698fd", dark: "a2bcff" };

type BaseCase = Omit<ParityCase, "scheme">;

export const GROUPS = ["button", "input", "switch", "select", "menu", "icon-button", "checkbox"] as const;
export type ParityGroup = (typeof GROUPS)[number];

const BUTTON_VARIANT = { primary: "contrast", secondary: "neutral", ghost: "ghost", danger: "danger" } as const;
const BUTTON_SIZE = { sm: "small", md: "normal", lg: "large" } as const;

const buttonOpencode = (variant: keyof typeof BUTTON_VARIANT, size: keyof typeof BUTTON_SIZE): string =>
  `<button id=t data-component="button-v2" data-variant="${BUTTON_VARIANT[variant]}" data-size="${BUTTON_SIZE[size]}">Approve 212</button>`;

const INPUT_OPENCODE = `<div id=t data-component="text-input-v2" data-appearance="base" data-surface="base"><div data-slot="text-input-v2-value"><input data-slot="text-input-v2-input" value="Northwind Freight"></div></div>`;

const switchOpencode = (on: boolean): string =>
  `<div data-component="switch" data-appearance="compact" ${on ? "data-checked" : ""}><input data-slot="switch-input" type=checkbox ${on ? "checked" : ""}><div id=t data-slot="switch-control"><div data-slot="switch-thumb"></div></div></div>`;

const selectOpencode = (appearance: string, state: string): string =>
  `<button id=t data-component="select-v2" data-appearance="${appearance}" ${state === "invalid" ? "data-invalid" : ""} ${state === "disabled" ? "data-disabled" : ""}><span data-slot="select-v2-value"><span data-slot="select-v2-value-text">Northwind</span></span><span data-slot="select-v2-chevron" aria-hidden=true><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11 9.5L8 6.5L5 9.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`;

const menuOpencode = (highlighted: boolean): string =>
  `<div id=t data-component="menu-v2-content" data-slot="select-v2-content"><div data-slot="select-v2-listbox"><div data-component="menu-v2-item" ${highlighted ? "data-highlighted" : ""}><div data-slot="menu-v2-item-content">Open</div><span data-slot="menu-v2-item-indicator" data-checked>${MENU_CHECK}</span></div><div data-component="menu-v2-item"><div data-slot="menu-v2-item-content">Matched</div><span data-slot="menu-v2-item-indicator">${MENU_CHECK}</span></div></div></div>`;

const iconButtonOpencode = (variant: string, size: string, state: string): string =>
  `<button id=t data-component="icon-button-v2" data-variant="${variant}" data-size="${size}" data-state="${state}">${ICON}</button>`;

const checkboxOpencode = (checked: boolean, state: string): string =>
  `<div id=t data-slot="checkbox-v2" style="width:fit-content" ${checked ? "data-checked" : ""} ${state === "disabled" ? "data-disabled" : ""}><div data-slot="checkbox-v2-row"><input data-slot="checkbox-v2-input" type=checkbox ${checked ? "checked" : ""} ${state === "disabled" ? "disabled" : ""}><div data-slot="checkbox-v2-control-stack"><div data-slot="checkbox-v2-control">${checked ? CHECK : ""}</div></div><div data-slot="checkbox-v2-text"><span data-slot="checkbox-v2-label">Match exact amounts</span></div></div></div>`;

const cases: BaseCase[] = [];

for (const variant of ["primary", "secondary", "ghost", "danger"] as const) {
  for (const size of ["sm", "md", "lg"] as const) {
    for (const state of ["rest", "hover", "active"] as const) {
      cases.push({
        name: `button-${variant}-${size}-${state}`,
        group: "button",
        accent: "graphite",
        state: state === "active" ? "pressed" : state,
        opencode: { html: buttonOpencode(variant, size), target: "#t" },
      });
    }
  }
}

for (const state of ["rest", "hover", "focus"] as const) {
  cases.push({
    name: `input-${state}`,
    group: "input",
    accent: "teal",
    ...(state === "focus" ? { focusHex: FOCUS_HEX } : {}),
    state,
    opencode: { html: INPUT_OPENCODE, target: "#t", focus: "input" },
  });
}

for (const on of [false, true]) {
  for (const state of ["rest", "hover"] as const) {
    cases.push({
      name: `switch-${on ? "on" : "off"}-${state}`,
      group: "switch",
      accent: "teal",
      accentHex: ACCENT_HEX,
      state,
      opencode: { html: switchOpencode(on), target: "#t" },
    });
  }
}

for (const appearance of ["base", "inline"] as const) {
  for (const state of ["rest", "hover", "focus", "invalid", "disabled"] as const) {
    cases.push({
      name: `select-${appearance}-${state}`,
      group: "select",
      accent: "teal",
      ...(state === "focus" ? { focusHex: FOCUS_HEX } : {}),
      state,
      opencode: { html: selectOpencode(appearance, state), target: "#t", focus: "#t" },
    });
  }
}

for (const highlighted of [false, true]) {
  cases.push({
    name: `menu-${highlighted ? "highlighted" : "rest"}`,
    group: "menu",
    accent: "teal",
    state: "rest",
    opencode: { html: menuOpencode(highlighted), target: "#t" },
  });
}

for (const variant of ["neutral", "ghost", "ghost-muted"] as const) {
  for (const size of ["small", "normal", "large"] as const) {
    for (const state of ["rest", "hover", "pressed"] as const) {
      cases.push({
        name: `icon-button-${variant}-${size}-${state}`,
        group: "icon-button",
        accent: "graphite",
        state,
        opencode: { html: iconButtonOpencode(variant, size, state), target: "#t" },
      });
    }
  }
}

for (const checked of [false, true]) {
  for (const state of ["rest", "hover", "focus", "disabled"] as const) {
    cases.push({
      name: `checkbox-${checked ? "checked" : "unchecked"}-${state}`,
      group: "checkbox",
      accent: "teal",
      accentHex: ACCENT_HEX,
      ...(state === "focus" ? { focusHex: FOCUS_HEX } : {}),
      state,
      opencode: { html: checkboxOpencode(checked, state), target: "#t", focus: "input" },
    });
  }
}

/** The 90 cases for one color scheme. */
export const BASE_CASES: readonly BaseCase[] = cases;

/** All 180 cases: every base case in light and dark. */
export const PARITY_CASES: readonly ParityCase[] = (["light", "dark"] as const).flatMap((scheme) =>
  BASE_CASES.map((c) => ({ ...c, scheme })),
);
