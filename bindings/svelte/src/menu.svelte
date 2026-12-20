<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";
  import type { Direction } from "bits-ui";

  type Props = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    dir?: Direction;
    children?: Snippet;
  };

  let { open = $bindable(undefined), defaultOpen = false, onOpenChange, dir, children }: Props = $props();

  let internalOpen = $state(untrack(() => defaultOpen));
  const currentOpen = $derived(open === undefined ? internalOpen : open);

  function handleOpenChange(next: boolean) {
    if (open === undefined) internalOpen = next;
    else open = next;
    onOpenChange?.(next);
  }
</script>

<DropdownMenu.Root open={currentOpen} onOpenChange={handleOpenChange} {dir}>
  {@render children?.()}
</DropdownMenu.Root>
