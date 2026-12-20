import type { HTMLAttributes } from "react";

export type TagVariant = "neutral" | "info" | "success" | "warning" | "danger";

export type TagProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: TagVariant;
};

export function Tag({ variant = "neutral", ...props }: TagProps) {
  return <span {...props} data-component="tag" data-variant={variant} />;
}
