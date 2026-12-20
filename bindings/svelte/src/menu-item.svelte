<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DropdownMenuItemProps } from "bits-ui";

  type Props = Omit<DropdownMenuItemProps, "child" | "children"> & {
    children?: Snippet;
  };

  let { disabled, onSelect, class: className, children, ...rest }: Props = $props();
</script>

<DropdownMenu.Item {...rest} {disabled} {onSelect} data-component="menu-item" class={className}>
  <span data-slot="menu-item-content">{@render children?.()}</span>
</DropdownMenu.Item>
