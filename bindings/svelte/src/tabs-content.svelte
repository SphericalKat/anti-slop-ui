<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { TabsContentProps } from "bits-ui";

  type Props = Omit<TabsContentProps, "child" | "children" | "value"> & {
    value: string;
    children?: Snippet;
  };

  let { value, class: className, children, ...rest }: Props = $props();
</script>

<TabsPrimitive.Content {...rest} {value} class={className}>
  {@render children?.()}
</TabsPrimitive.Content>
