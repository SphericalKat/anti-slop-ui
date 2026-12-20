<script lang="ts">
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DialogTitleProps } from "bits-ui";

  type Props = Omit<DialogTitleProps, "child" | "children"> & {
    children?: Snippet;
  };

  let { children, ...rest }: Props = $props();
</script>

<Dialog.Title {...rest} data-slot="title">
  {@render children?.()}
</Dialog.Title>
