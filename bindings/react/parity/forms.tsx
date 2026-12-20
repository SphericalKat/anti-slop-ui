import { renderToStaticMarkup } from "react-dom/server";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types";
import { Checkbox } from "../src/checkbox";
import { Input } from "../src/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../src/select";
import { Switch } from "../src/switch";

const INPUT = /^input-(rest|hover|focus)$/;
const SWITCH = /^switch-(on|off)-(rest|hover)$/;
const SELECT = /^select-(base|inline)-(rest|hover|focus|invalid|disabled)$/;
const CHECKBOX = /^checkbox-(checked|unchecked)-(rest|hover|focus|disabled)$/;

function input(): BindingRender {
  return {
    html: renderToStaticMarkup(<Input defaultValue="Northwind Freight" style={{ width: 280 }} />),
    target: '[data-component="input"]',
    focus: '[data-component="input"]',
  };
}

function switchControl(on: boolean): BindingRender {
  return {
    html: renderToStaticMarkup(<Switch defaultChecked={on} aria-label="Match exact amounts" />),
    target: '[data-component="switch"] [data-slot="switch-control"]',
  };
}

function select(appearance: "base" | "inline", state: string): BindingRender {
  return {
    html: renderToStaticMarkup(
      <Select defaultValue="northwind" disabled={state === "disabled"}>
        <SelectTrigger
          appearance={appearance}
          invalid={state === "invalid"}
          aria-label="Vendor"
        />
        <SelectContent>
          <SelectItem value="northwind">Northwind</SelectItem>
          <SelectItem value="matched">Matched</SelectItem>
        </SelectContent>
      </Select>,
    ),
    target: '[data-component="select"]',
    focus: '[data-component="select"]',
  };
}

function checkbox(checked: boolean, state: string): BindingRender {
  return {
    html: renderToStaticMarkup(
      <Checkbox defaultChecked={checked} disabled={state === "disabled"}>
        Match exact amounts
      </Checkbox>,
    ),
    target: '[data-component="checkbox"]',
  };
}

function render(caseName: string): BindingRender {
  const inputMatch = INPUT.exec(caseName);
  if (inputMatch) return input();
  const switchMatch = SWITCH.exec(caseName);
  if (switchMatch) return switchControl(switchMatch[1] === "on");
  const selectMatch = SELECT.exec(caseName);
  if (selectMatch) return select(selectMatch[1] as "base" | "inline", selectMatch[2]!);
  const checkboxMatch = CHECKBOX.exec(caseName);
  if (checkboxMatch) return checkbox(checkboxMatch[1] === "checked", checkboxMatch[2]!);
  throw new Error(`react forms adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "react",
  cases: ["input-", "switch-", "select-", "checkbox-"],
  render,
};

export default adapter;
