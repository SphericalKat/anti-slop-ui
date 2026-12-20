<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Variant = "primary" | "secondary" | "ghost" | "danger";
  type Size = "sm" | "md" | "lg";

  let {
    variant = "secondary",
    size = "md",
    type = "button",
    children,
    ...rest
  }: HTMLButtonAttributes & { variant?: Variant; size?: Size; children?: Snippet } = $props();
</script>

<button {type} data-component="button" data-variant={variant} data-size={size} {...rest}>
  {@render children?.()}
</button>
