import * as SwitchPrimitive from "@radix-ui/react-switch";
import { useState } from "react";
import type { ComponentPropsWithoutRef } from "react";

export type SwitchProps = Omit<ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>, "asChild">;

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  ...props
}: SwitchProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isChecked = checked !== undefined ? checked : uncontrolledChecked;

  return (
    <SwitchPrimitive.Root
      data-component="switch"
      data-checked={isChecked ? "" : undefined}
      checked={isChecked}
      onCheckedChange={(next) => {
        if (checked === undefined) setUncontrolledChecked(next);
        onCheckedChange?.(next);
      }}
      {...props}
    >
      <span data-slot="switch-control">
        <span data-slot="switch-thumb" />
      </span>
    </SwitchPrimitive.Root>
  );
}
