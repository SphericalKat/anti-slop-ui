<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    size?: "default" | "compact";
    children?: Snippet;
  };

  let { size = "default", class: className, children, ...rest }: Props = $props();
</script>

<div {...rest} data-component="group" data-size={size === "compact" ? "compact" : undefined} class={className}>
  {@render children?.()}
</div>
