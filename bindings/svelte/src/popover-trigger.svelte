<script lang="ts">
  import { Popover } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { PopoverTriggerProps } from "bits-ui";

  type Props = Omit<PopoverTriggerProps, "child" | "children"> & {
    children?: Snippet;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
  };

  let { children, child, ...rest }: Props = $props();
</script>

<Popover.Trigger {...rest} {child}>
  {@render children?.()}
</Popover.Trigger>
