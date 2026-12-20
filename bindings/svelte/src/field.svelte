<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class"> & {
    state?: "invalid";
    class?: string;
    children?: Snippet;
  };

  let { state, class: className, children, ...rest }: Props = $props();
</script>

<div data-component="field" data-state={state} class={className} {...rest}>
  {@render children?.()}
</div>
