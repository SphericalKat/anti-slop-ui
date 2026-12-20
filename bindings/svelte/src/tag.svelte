<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Variant = "neutral" | "info" | "success" | "warning" | "danger";

  let {
    variant = "neutral",
    children,
    ...rest
  }: HTMLAttributes<HTMLSpanElement> & { variant?: Variant; children?: Snippet } = $props();
</script>

<span data-component="tag" data-variant={variant} {...rest}>{@render children?.()}</span>
