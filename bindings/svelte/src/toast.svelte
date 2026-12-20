<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Variant = "neutral" | "info" | "success" | "warning" | "danger";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    variant?: Variant;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    duration?: number;
    children?: Snippet;
  };

  let {
    variant = "neutral",
    open,
    defaultOpen,
    onOpenChange,
    duration,
    class: className,
    children,
    ...rest
  }: Props = $props();

</script>

{#if open !== false}
  <div
    {...rest}
    data-component="toast"
    data-variant={variant}
    role={variant === "danger" || variant === "warning" ? "alert" : "status"}
    class={className}
  >
    <span data-component="status-dot" data-variant={variant} aria-hidden="true"></span>
    <span>{@render children?.()}</span>
  </div>
{/if}
