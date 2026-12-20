<script lang="ts">
  import { untrack } from "svelte";
  import { Select as BitsSelect } from "bits-ui";
  import type { Snippet } from "svelte";

  type SelectItemOption = { value: string; label: string; disabled?: boolean };

  type Props = {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
    name?: string;
    required?: boolean;
    items?: SelectItemOption[];
    children?: Snippet;
  };

  let {
    value,
    defaultValue = "",
    onValueChange,
    open,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    name,
    required = false,
    items,
    children,
  }: Props = $props();

  let internalValue = $state(untrack(() => defaultValue));
  let internalOpen = $state(untrack(() => defaultOpen));
  const currentValue = $derived(value ?? internalValue);
  const currentOpen = $derived(open ?? internalOpen);

  function handleValueChange(next: string) {
    if (value === undefined) internalValue = next;
    onValueChange?.(next);
  }

  function handleOpenChange(next: boolean) {
    if (open === undefined) internalOpen = next;
    onOpenChange?.(next);
  }
</script>

<BitsSelect.Root
  type="single"
  value={currentValue}
  onValueChange={handleValueChange}
  open={currentOpen}
  onOpenChange={handleOpenChange}
  {disabled}
  {name}
  {required}
  {items}
>
  {@render children?.()}
</BitsSelect.Root>
