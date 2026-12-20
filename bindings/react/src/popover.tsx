import type { ReactNode } from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

export type PopoverProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};

export function Popover({ open, defaultOpen, onOpenChange, children }: PopoverProps) {
  return (
    <PopoverPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </PopoverPrimitive.Root>
  );
}

export type PopoverTriggerProps = Omit<PopoverPrimitive.PopoverTriggerProps, "asChild">;

export function PopoverTrigger({ children, ...props }: PopoverTriggerProps) {
  return (
    <PopoverPrimitive.Trigger {...props} asChild>
      {children}
    </PopoverPrimitive.Trigger>
  );
}

export type PopoverContentProps = Omit<PopoverPrimitive.PopoverContentProps, "asChild">;

export function PopoverContent({ className, sideOffset, children, ...props }: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content data-component="popover" className={className} sideOffset={sideOffset} {...props}>
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
