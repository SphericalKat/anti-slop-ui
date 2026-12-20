<script lang="ts">
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DialogCloseProps } from "bits-ui";

  type Props = Omit<DialogCloseProps, "child" | "children"> & {
    children?: Snippet;
    child?: Snippet<[{ props: Record<string, unknown> }]>;
  };

  let { children, child, ...rest }: Props = $props();
</script>

<Dialog.Close {...rest} {child}>
  {@render children?.()}
</Dialog.Close>
