import type { ComponentPropsWithoutRef } from "react";

export type NavListProps = Omit<ComponentPropsWithoutRef<"nav">, "aria-label"> & {
  label: string;
};

export function NavList({ label, className, children, ...props }: NavListProps) {
  return (
    <nav data-component="nav-list" aria-label={label} className={className} {...props}>
      {children}
    </nav>
  );
}
