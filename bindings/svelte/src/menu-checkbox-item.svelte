<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";
  import type { DropdownMenuCheckboxItemProps } from "bits-ui";

  type Props = Omit<DropdownMenuCheckboxItemProps, "child" | "children" | "checked" | "onCheckedChange"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    children?: Snippet;
  };

  let {
    checked = $bindable(undefined),
    defaultChecked = false,
    onCheckedChange,
    disabled,
    onSelect,
    class: className,
    children,
    ...rest
  }: Props = $props();

  let internalChecked = $state(untrack(() => defaultChecked));
  const currentChecked = $derived(checked === undefined ? internalChecked : checked);

  function handleCheckedChange(next: boolean) {
    if (checked === undefined) internalChecked = next;
    else checked = next;
    onCheckedChange?.(next);
  }
</script>

<DropdownMenu.CheckboxItem
  {...rest}
  {disabled}
  {onSelect}
  checked={currentChecked}
  onCheckedChange={handleCheckedChange}
  data-component="menu-item"
  class={className}
>
  <span data-slot="menu-item-content">{@render children?.()}</span>
  <span data-slot="menu-item-indicator" data-checked={currentChecked ? "" : undefined} aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>
  </span>
</DropdownMenu.CheckboxItem>
