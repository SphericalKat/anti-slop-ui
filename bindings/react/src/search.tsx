import type { ComponentPropsWithoutRef } from "react";

export type SearchProps = Omit<ComponentPropsWithoutRef<"input">, "type">;

export function Search({ className, ...props }: SearchProps) {
  return (
    <label data-component="search" className={className}>
      <span aria-hidden="true">⌕</span>
      <input type="search" {...props} />
    </label>
  );
}
