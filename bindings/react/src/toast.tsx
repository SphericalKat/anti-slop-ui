import type { ReactNode } from "react";
import * as ToastPrimitive from "@radix-ui/react-toast";

export type ToastProviderProps = Omit<ToastPrimitive.ToastProviderProps, "children"> & { children?: ReactNode };

export function ToastProvider({ children, ...props }: ToastProviderProps) {
  return (
    <ToastPrimitive.Provider {...props}>
      {children}
      <ToastPrimitive.Viewport data-slot="toast-viewport" />
    </ToastPrimitive.Provider>
  );
}

export type ToastVariant = "neutral" | "info" | "success" | "warning" | "danger";

export type ToastProps = Omit<ToastPrimitive.ToastProps, "asChild" | "children"> & {
  variant?: ToastVariant;
  children?: ReactNode;
};

export function Toast({ variant = "neutral", className, children, ...props }: ToastProps) {
  const role = variant === "warning" || variant === "danger" ? "alert" : "status";
  return (
    <ToastPrimitive.Root data-component="toast" role={role} className={className} {...props}>
      <span data-component="status-dot" data-variant={variant} aria-hidden="true" />
      <span>{children}</span>
    </ToastPrimitive.Root>
  );
}
