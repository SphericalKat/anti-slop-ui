import type { ComponentPropsWithoutRef } from "react";

export type TextareaProps = ComponentPropsWithoutRef<"textarea"> & {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
};

export function Textarea({ size = "md", invalid = false, ...props }: TextareaProps) {
  return (
    <textarea
      data-component="textarea"
      data-size={size}
      aria-invalid={invalid ? "true" : undefined}
      {...props}
    />
  );
}
