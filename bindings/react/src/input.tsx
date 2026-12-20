import type { ComponentPropsWithoutRef } from "react";

export type InputProps = Omit<ComponentPropsWithoutRef<"input">, "size"> & {
  size?: "sm" | "md" | "lg";
  invalid?: boolean;
};

export function Input({ size = "md", invalid = false, ...props }: InputProps) {
  return (
    <input
      data-component="input"
      data-size={size}
      aria-invalid={invalid ? "true" : undefined}
      {...props}
    />
  );
}
