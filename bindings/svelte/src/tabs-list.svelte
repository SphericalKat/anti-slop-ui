<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { TabsListProps } from "bits-ui";

  type Props = Omit<TabsListProps, "child" | "children"> & {
    label?: string;
    children?: Snippet;
  };

  let { label, class: className, children, ...rest }: Props = $props();
</script>

<TabsPrimitive.List {...rest} data-slot="list" aria-label={label} class={className}>
  {@render children?.()}
</TabsPrimitive.List>
