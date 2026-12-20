<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    label: string;
    children?: Snippet;
  };

  let { label, class: className, children, ...rest }: Props = $props();
</script>

<nav {...rest} data-component="nav-list" aria-label={label} class={className}>
  {@render children?.()}
</nav>
