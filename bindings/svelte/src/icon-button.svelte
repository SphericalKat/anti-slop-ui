<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Variant = "ghost" | "secondary" | "muted";
  type Size = "sm" | "md" | "lg";

  let {
    variant = "ghost",
    size = "md",
    label,
    type = "button",
    children,
    ...rest
  }: HTMLButtonAttributes & { variant?: Variant; size?: Size; label: string; children?: Snippet } = $props();
</script>

<button {type} data-component="icon-button" data-variant={variant} data-size={size} aria-label={label} {...rest}>
  {@render children?.()}
</button>
