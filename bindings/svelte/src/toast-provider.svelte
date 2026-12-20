<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & { children?: Snippet };

  let { class: className, children, ...rest }: Props = $props();
</script>

{@render children?.()}
<div {...rest} data-slot="toast-viewport" class={className}></div>
