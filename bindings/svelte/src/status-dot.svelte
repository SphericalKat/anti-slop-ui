<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  type Variant = "neutral" | "info" | "success" | "warning" | "danger";

  let { variant = "neutral", ...rest }: HTMLAttributes<HTMLSpanElement> & { variant?: Variant } = $props();
</script>

<span data-component="status-dot" data-variant={variant} aria-hidden="true" {...rest}></span>
