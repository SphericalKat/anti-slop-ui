import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { useState } from "react";
import type { CheckedState } from "@radix-ui/react-checkbox";
import type { ComponentPropsWithoutRef } from "react";

const CHECK = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
  >
    <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
  </svg>
);

export type CheckboxProps = Omit<ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>, "asChild">;

export function Checkbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  children,
  ...props
}: CheckboxProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState<CheckedState>(defaultChecked);
  const isChecked = checked !== undefined ? checked : uncontrolledChecked;

  return (
    <CheckboxPrimitive.Root
      data-component="checkbox"
      data-checked={isChecked === true ? "" : undefined}
      checked={isChecked}
      onCheckedChange={(next) => {
        if (checked === undefined) setUncontrolledChecked(next);
        onCheckedChange?.(next);
      }}
      {...props}
    >
      <span data-slot="checkbox-control">
        <span data-slot="checkbox-indicator">{CHECK}</span>
      </span>
      {children != null ? <span>{children}</span> : null}
    </CheckboxPrimitive.Root>
  );
}
