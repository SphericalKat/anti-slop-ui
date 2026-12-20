import type { ComponentPropsWithoutRef } from "react";

export type GroupProps = Omit<ComponentPropsWithoutRef<"div">, "data-size"> & {
  size?: "default" | "compact";
};

export function Group({ size = "default", className, children, ...props }: GroupProps) {
  return (
    <div data-component="group" data-size={size === "compact" ? "compact" : undefined} className={className} {...props}>
      {children}
    </div>
  );
}
