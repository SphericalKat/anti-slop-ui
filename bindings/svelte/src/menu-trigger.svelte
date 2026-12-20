<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DropdownMenuTriggerProps } from "bits-ui";

  type Props = Omit<DropdownMenuTriggerProps, "child" | "children"> & {
    children?: Snippet;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
  };

  let { children, child, ...rest }: Props = $props();
</script>

<DropdownMenu.Trigger {...rest} {child}>
  {@render children?.()}
</DropdownMenu.Trigger>
