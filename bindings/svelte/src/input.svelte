<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";

  type Size = "sm" | "md" | "lg";

  type Props = Omit<HTMLInputAttributes, "size"> & {
    size?: Size;
    invalid?: boolean;
  };

  let { size = "md", invalid = false, ...rest }: Props = $props();
</script>

<input
  data-component="input"
  data-size={size}
  aria-invalid={invalid ? "true" : undefined}
  {...rest}
/>
