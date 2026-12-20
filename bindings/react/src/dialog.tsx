import type { ComponentPropsWithoutRef, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

export type DialogSectionProps = ComponentPropsWithoutRef<"div">;

export type DialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};

export function Dialog({ open, defaultOpen, onOpenChange, children }: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}

export type DialogTriggerProps = Omit<DialogPrimitive.DialogTriggerProps, "asChild">;

export function DialogTrigger({ children, ...props }: DialogTriggerProps) {
  return (
    <DialogPrimitive.Trigger {...props} asChild>
      {children}
    </DialogPrimitive.Trigger>
  );
}

export type DialogCloseProps = Omit<DialogPrimitive.DialogCloseProps, "asChild">;

export function DialogClose({ children, ...props }: DialogCloseProps) {
  return (
    <DialogPrimitive.Close {...props} asChild>
      {children}
    </DialogPrimitive.Close>
  );
}

export type DialogContentProps = Omit<DialogPrimitive.DialogContentProps, "asChild">;

export function DialogContent({ className, children, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay data-slot="dialog-overlay" />
      <DialogPrimitive.Content data-component="dialog" className={className} {...props}>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, children, ...props }: DialogSectionProps) {
  return (
    <div data-slot="header" className={className} {...props}>
      {children}
    </div>
  );
}

export type DialogTitleProps = Omit<DialogPrimitive.DialogTitleProps, "asChild">;

export function DialogTitle({ children, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title data-slot="title" {...props}>
      {children}
    </DialogPrimitive.Title>
  );
}

export function DialogBody({ className, children, ...props }: DialogSectionProps) {
  return (
    <div data-slot="body" className={className} {...props}>
      {children}
    </div>
  );
}

export function DialogFooter({ className, children, ...props }: DialogSectionProps) {
  return (
    <div data-slot="footer" className={className} {...props}>
      {children}
    </div>
  );
}
