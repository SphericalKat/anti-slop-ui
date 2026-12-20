import { renderToStaticMarkup } from "react-dom/server";
import { Button, IconButton, type ButtonSize, type ButtonVariant, type IconButtonSize, type IconButtonVariant } from "../src/index";
import type { BindingCaseRenderer, BindingRender } from "../../../tests/parity/types";

const ICON = (
  <svg
    data-slot="icon-svg"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
  >
    <path d="m4 8 4-4m-4 4 4 4M4 8h8" />
  </svg>
);

const BUTTON = /^button-(primary|secondary|ghost|danger)-(sm|md|lg)-(rest|hover|active)$/;
const ICON_BUTTON = /^icon-button-(neutral|ghost|ghost-muted)-(small|normal|large)-(rest|hover|pressed)$/;

const ICON_BUTTON_VARIANT: Record<string, IconButtonVariant> = {
  neutral: "secondary",
  ghost: "ghost",
  "ghost-muted": "muted",
};
const ICON_BUTTON_SIZE: Record<string, IconButtonSize> = { small: "sm", normal: "md", large: "lg" };

function button(variant: ButtonVariant, size: ButtonSize): BindingRender {
  return {
    html: renderToStaticMarkup(
      <Button id="t" variant={variant} size={size}>
        Approve 212
      </Button>,
    ),
    target: "#t",
  };
}

function iconButton(variant: string, size: string, state: string): BindingRender {
  const html = renderToStaticMarkup(
    <IconButton
      id="t"
      variant={ICON_BUTTON_VARIANT[variant]}
      size={ICON_BUTTON_SIZE[size]}
      label="More"
      {...(state === "pressed" ? { "data-state": "pressed" } : {})}
    >
      {ICON}
    </IconButton>,
  );
  return { html, target: "#t" };
}

function render(caseName: string): BindingRender {
  const buttonMatch = BUTTON.exec(caseName);
  if (buttonMatch) return button(buttonMatch[1] as ButtonVariant, buttonMatch[2] as ButtonSize);
  const iconButtonMatch = ICON_BUTTON.exec(caseName);
  if (iconButtonMatch) return iconButton(iconButtonMatch[1]!, iconButtonMatch[2]!, iconButtonMatch[3]!);
  throw new Error(`react actions adapter has no renderer for case "${caseName}"`);
}

const adapter: BindingCaseRenderer = {
  binding: "react",
  cases: ["button-", "icon-button-"],
  render,
};

export default adapter;
