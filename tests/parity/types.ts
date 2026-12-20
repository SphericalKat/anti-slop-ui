export type BindingId = "css" | "react" | "vue" | "svelte";

export type ParityCase = {
  name: string;
  group: string;
  scheme: "light" | "dark";
  accent: "teal" | "green" | "plum" | "vermilion" | "graphite";
  accentHex?: string;
  focusHex?: { light: string; dark: string };
  state: "rest" | "hover" | "pressed" | "focus" | "invalid" | "disabled";
  opencode: { html: string; target: string; focus?: string };
};

export type BindingRender = { html: string; target: string; focus?: string };

export type BindingCaseRenderer = {
  binding: BindingId;
  cases: string[];
  render(caseName: string): BindingRender | Promise<BindingRender>;
};
