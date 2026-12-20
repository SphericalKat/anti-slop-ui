<script lang="ts">
  import type { HTMLTextareaAttributes } from "svelte/elements";

  type Size = "sm" | "md" | "lg";

  type Props = Omit<HTMLTextareaAttributes, "size"> & {
    size?: Size;
    invalid?: boolean;
  };

  let { size = "md", invalid = false, ...rest }: Props = $props();
</script>

<textarea
  data-component="textarea"
  data-size={size}
  aria-invalid={invalid ? "true" : undefined}
  {...rest}
></textarea>
