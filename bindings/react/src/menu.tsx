import { useState, type ReactNode } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MenuCheckIcon } from "./menu-view";

export type MenuProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  dir?: "ltr" | "rtl";
  children?: ReactNode;
};

export function Menu({ open, defaultOpen, onOpenChange, dir, children }: MenuProps) {
  return (
    <DropdownMenu.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} dir={dir}>
      {children}
    </DropdownMenu.Root>
  );
}

export type MenuTriggerProps = Omit<DropdownMenu.DropdownMenuTriggerProps, "asChild">;

export function MenuTrigger({ children, ...props }: MenuTriggerProps) {
  return (
    <DropdownMenu.Trigger {...props} asChild>
      {children}
    </DropdownMenu.Trigger>
  );
}

export type MenuContentProps = Omit<DropdownMenu.DropdownMenuContentProps, "asChild">;

export function MenuContent({ className, sideOffset, children, ...props }: MenuContentProps) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content data-component="menu" className={className} sideOffset={sideOffset} {...props}>
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

export type MenuItemProps = Omit<DropdownMenu.DropdownMenuItemProps, "asChild">;

export function MenuItem({ className, children, ...props }: MenuItemProps) {
  return (
    <DropdownMenu.Item data-component="menu-item" className={className} {...props}>
      <span data-slot="menu-item-content">{children}</span>
    </DropdownMenu.Item>
  );
}

export type MenuCheckboxItemProps = Omit<DropdownMenu.DropdownMenuCheckboxItemProps, "asChild" | "checked" | "defaultChecked" | "onCheckedChange"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function MenuCheckboxItem({
  checked,
  defaultChecked = false,
  onCheckedChange,
  className,
  children,
  ...props
}: MenuCheckboxItemProps) {
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : uncontrolledChecked;

  function handleCheckedChange(next: boolean | "indeterminate") {
    const value = next === true;
    if (!isControlled) setUncontrolledChecked(value);
    onCheckedChange?.(value);
  }

  return (
    <DropdownMenu.CheckboxItem
      {...props}
      data-component="menu-item"
      data-checked={isChecked ? "" : undefined}
      checked={isChecked}
      onCheckedChange={handleCheckedChange}
      className={className}
    >
      <span data-slot="menu-item-content">{children}</span>
      <DropdownMenu.ItemIndicator
        forceMount
        data-slot="menu-item-indicator"
        data-checked={isChecked ? "" : undefined}
        aria-hidden="true"
      >
        <MenuCheckIcon />
      </DropdownMenu.ItemIndicator>
    </DropdownMenu.CheckboxItem>
  );
}

export type MenuGroupLabelProps = Omit<DropdownMenu.DropdownMenuLabelProps, "asChild">;

export function MenuGroupLabel({ children, ...props }: MenuGroupLabelProps) {
  return (
    <DropdownMenu.Label data-slot="menu-group-label" {...props}>
      {children}
    </DropdownMenu.Label>
  );
}
