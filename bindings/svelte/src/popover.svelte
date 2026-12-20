<script lang="ts">
  import { Popover } from "bits-ui";
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";

  type Props = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: Snippet;
  };

  let { open = $bindable(undefined), defaultOpen = false, onOpenChange, children }: Props = $props();

  let internalOpen = $state(untrack(() => defaultOpen));
  const currentOpen = $derived(open === undefined ? internalOpen : open);

  function handleOpenChange(next: boolean) {
    if (open === undefined) internalOpen = next;
    else open = next;
    onOpenChange?.(next);
  }
</script>

<Popover.Root open={currentOpen} onOpenChange={handleOpenChange}>
  {@render children?.()}
</Popover.Root>
