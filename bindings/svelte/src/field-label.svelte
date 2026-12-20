<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLLabelAttributes } from "svelte/elements";

  let { children, ...rest }: HTMLLabelAttributes & { children?: Snippet } = $props();
</script>

<label data-slot="label" {...rest}>{@render children?.()}</label>
