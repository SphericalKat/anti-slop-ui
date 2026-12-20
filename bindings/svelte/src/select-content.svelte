<script lang="ts">
  import { Select } from "bits-ui";
  import type { SelectContentProps } from "bits-ui";
  import type { Snippet } from "svelte";

  type Props = Omit<SelectContentProps, "child" | "children" | "class"> & {
    class?: string;
    children?: Snippet;
  };

  let { class: className, children, ...rest }: Props = $props();
</script>

<Select.Portal>
  <Select.Content data-component="menu" data-slot="select-content" class={className} {...rest}>
    <Select.Viewport data-slot="select-listbox">
      {@render children?.()}
    </Select.Viewport>
  </Select.Content>
</Select.Portal>
