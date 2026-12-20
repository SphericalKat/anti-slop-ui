import type { ComponentPropsWithoutRef } from "react";

export type FieldProps = ComponentPropsWithoutRef<"div"> & {
  state?: "invalid";
};

export function Field({ state, ...props }: FieldProps) {
  return <div data-component="field" data-state={state} {...props} />;
}

export function FieldLabel(props: ComponentPropsWithoutRef<"label">) {
  return <label data-slot="label" {...props} />;
}

export function FieldHint(props: ComponentPropsWithoutRef<"p">) {
  return <p data-slot="hint" {...props} />;
}

export function FieldError(props: ComponentPropsWithoutRef<"p">) {
  return <p data-slot="error" {...props} />;
}
