<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { children?: Snippet };

  let { class: className, children, ...rest }: Props = $props();
</script>

<div {...rest} data-component="row" class={className}>
  {@render children?.()}
</div>
