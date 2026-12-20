<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { TabsTriggerProps } from "bits-ui";

  type Props = Omit<TabsTriggerProps, "child" | "children" | "value"> & {
    value: string;
    children?: Snippet;
  };

  let { value, class: className, children, ...rest }: Props = $props();
</script>

<TabsPrimitive.Trigger {...rest} {value} data-slot="tab" class={className}>
  {@render children?.()}
</TabsPrimitive.Trigger>
