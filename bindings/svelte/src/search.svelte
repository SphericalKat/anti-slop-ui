<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  type Props = Omit<HTMLInputAttributes, "class" | "type"> & {
    class?: string;
  };

  let { class: className, ...rest }: Props = $props();
</script>

<label data-component="search" class={className}>
  <span aria-hidden="true">⌕</span>
  <input type="search" {...rest} />
</label>
