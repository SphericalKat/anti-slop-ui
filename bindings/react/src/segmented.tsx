import { useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type SegmentedOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type SegmentedProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "defaultValue" | "children" | "onChange"
> & {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label: string;
};

export function Segmented({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  ...props
}: SegmentedProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const selectedValue = value !== undefined ? value : uncontrolledValue;

  return (
    <div data-component="segmented" role="group" aria-label={label} {...props}>
      {options.map((option) => {
        const selected = option.value === selectedValue;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected ? "true" : "false"}
            disabled={option.disabled}
            data-state={selected ? "pressed" : undefined}
            onClick={() => {
              if (value === undefined) setUncontrolledValue(option.value);
              onValueChange?.(option.value);
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
