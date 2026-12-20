<script lang="ts">
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DialogTriggerProps } from "bits-ui";

  type Props = Omit<DialogTriggerProps, "child" | "children"> & {
    children?: Snippet;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
  };

  let { children, child, ...rest }: Props = $props();
</script>

<Dialog.Trigger {...rest} {child}>
  {@render children?.()}
</Dialog.Trigger>
