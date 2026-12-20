<script lang="ts">
  import { Select } from "bits-ui";
  import type { SelectTriggerProps } from "bits-ui";

  type Appearance = "base" | "small" | "large" | "inline";

  type Props = Omit<SelectTriggerProps, "child" | "children" | "class"> & {
    appearance?: Appearance;
    invalid?: boolean;
    placeholder?: string;
    class?: string;
  };

  let { appearance = "base", invalid = false, placeholder, class: className, ...rest }: Props = $props();
</script>

<Select.Trigger
  data-component="select"
  data-appearance={appearance}
  data-invalid={invalid ? "" : undefined}
  class={className}
  {...rest}
>
  <span data-slot="select-value">
    <span data-slot="select-value-text">
      <Select.Value {placeholder} />
    </span>
  </span>
  <span data-slot="select-chevron" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M11 9.5L8 6.5L5 9.5"
        stroke="currentColor"
        stroke-width="1"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </span>
</Select.Trigger>
