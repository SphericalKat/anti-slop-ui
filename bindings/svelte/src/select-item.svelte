<script lang="ts">
  import { Select } from "bits-ui";
  import type { SelectItemProps } from "bits-ui";
  import type { Snippet } from "svelte";

  type Props = Omit<SelectItemProps, "child" | "children" | "class"> & {
    class?: string;
    children?: Snippet;
  };

  let { value, disabled = false, label, class: className, children: labelContent, ...rest }: Props = $props();
</script>

<Select.Item data-component="menu-item" {value} {disabled} {label} class={className} {...rest}>
  {#snippet children({ selected })}
    <span data-slot="menu-item-content">{@render labelContent?.()}</span>
    <span data-slot="menu-item-indicator" data-checked={selected ? "" : undefined} aria-hidden="true">
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
      </svg>
    </span>
  {/snippet}
</Select.Item>
