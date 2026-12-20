import type { ComponentPropsWithoutRef } from "react";

export type RowProps = ComponentPropsWithoutRef<"div">;

export function Row({ className, children, ...props }: RowProps) {
  return (
    <div data-component="row" className={className} {...props}>
      {children}
    </div>
  );
}
