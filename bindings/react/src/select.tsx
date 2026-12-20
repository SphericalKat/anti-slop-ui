import * as SelectPrimitive from "@radix-ui/react-select";
import { Children, createContext, isValidElement, useContext, useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

const CHEVRON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M11 9.5L8 6.5L5 9.5"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MENU_CHECK = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
  </svg>
);

type SelectState = {
  value: string | undefined;
  labels: Map<string, ReactNode>;
};

const SelectStateContext = createContext<SelectState>({ value: undefined, labels: new Map() });

export type SelectProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Root>;

export function Select({ value, defaultValue, onValueChange, children, ...props }: SelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);
  const currentValue = value !== undefined ? value : uncontrolledValue;
  const labels = new Map<string, ReactNode>();
  collectLabels(children, labels);

  return (
    <SelectStateContext.Provider value={{ value: currentValue, labels }}>
      <SelectPrimitive.Root
        value={currentValue ?? ""}
        onValueChange={(next) => {
          if (value === undefined) setUncontrolledValue(next);
          onValueChange?.(next);
        }}
        {...props}
      >
        {children}
      </SelectPrimitive.Root>
    </SelectStateContext.Provider>
  );
}

export type SelectAppearance = "base" | "small" | "large" | "inline";

export type SelectTriggerProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "placeholder" | "children"
> & {
  appearance?: SelectAppearance;
  invalid?: boolean;
  placeholder?: string;
};

export function SelectTrigger({
  appearance = "base",
  invalid = false,
  placeholder,
  ...props
}: SelectTriggerProps) {
  const { value, labels } = useContext(SelectStateContext);
  const label = value === undefined ? undefined : labels.get(value);

  return (
    <SelectPrimitive.Trigger
      data-component="select"
      data-appearance={appearance}
      data-invalid={invalid ? "" : undefined}
      {...props}
    >
      <span data-slot="select-value">
        <span data-slot="select-value-text">
          <SelectPrimitive.Value placeholder={placeholder}>{label}</SelectPrimitive.Value>
        </span>
      </span>
      <span data-slot="select-chevron" aria-hidden="true">
        {CHEVRON}
      </span>
    </SelectPrimitive.Trigger>
  );
}

export type SelectContentProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Content>;

export function SelectContent({ children, ...props }: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content data-component="menu" data-slot="select-content" {...props}>
        <SelectPrimitive.Viewport data-slot="select-listbox">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export type SelectItemProps = ComponentPropsWithoutRef<typeof SelectPrimitive.Item>;

export function SelectItem({ value, children, ...props }: SelectItemProps) {
  const { value: selectedValue } = useContext(SelectStateContext);
  const checked = selectedValue === value;

  return (
    <SelectPrimitive.Item data-component="menu-item" value={value} {...props}>
      <span data-slot="menu-item-content">
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </span>
      <span
        data-slot="menu-item-indicator"
        aria-hidden="true"
        data-checked={checked ? "" : undefined}
      >
        {MENU_CHECK}
      </span>
    </SelectPrimitive.Item>
  );
}

function collectLabels(children: ReactNode, labels: Map<string, ReactNode>): void {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as { value?: unknown; children?: ReactNode };
    if (child.type === SelectItem && typeof props.value === "string") {
      labels.set(props.value, props.children);
    }
    if (props.children !== undefined) collectLabels(props.children, labels);
  });
}
