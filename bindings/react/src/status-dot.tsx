import type { HTMLAttributes } from "react";

export type StatusDotVariant = "neutral" | "info" | "success" | "warning" | "danger";

export type StatusDotProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: StatusDotVariant;
};

export function StatusDot({ variant = "neutral", ...props }: StatusDotProps) {
  return <span {...props} data-component="status-dot" data-variant={variant} aria-hidden="true" />;
}
