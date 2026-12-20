<script lang="ts">
  import { untrack } from "svelte";
  import { Checkbox } from "bits-ui";
  import type { CheckboxRootProps } from "bits-ui";
  import type { Snippet } from "svelte";

  type Props = Omit<CheckboxRootProps, "checked" | "onCheckedChange" | "child" | "children" | "class" | "value"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    value?: string;
    class?: string;
    children?: Snippet;
  };

  let {
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    name,
    value,
    required = false,
    class: className,
    children,
    ...rest
  }: Props = $props();

  let internal = $state(untrack(() => defaultChecked));
  const current = $derived(checked ?? internal);

  function handleCheckedChange(next: boolean) {
    if (checked === undefined) internal = next;
    onCheckedChange?.(next);
  }
</script>

<Checkbox.Root
  data-component="checkbox"
  data-checked={current ? "" : undefined}
  checked={current}
  onCheckedChange={handleCheckedChange}
  {disabled}
  {name}
  {value}
  {required}
  class={className}
  {...rest}
>
  <span data-slot="checkbox-control">
    <span data-slot="checkbox-indicator">
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        aria-hidden="true"
      >
        <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
      </svg>
    </span>
  </span>
  {#if children}
    <span>{@render children()}</span>
  {/if}
</Checkbox.Root>
