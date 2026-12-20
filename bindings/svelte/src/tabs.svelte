<script lang="ts">
  import { Tabs as TabsPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";
  import type { TabsRootProps } from "bits-ui";

  type Props = Omit<TabsRootProps, "child" | "children" | "value" | "onValueChange"> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    children?: Snippet;
  };

  let {
    value = $bindable(undefined),
    defaultValue = "",
    onValueChange,
    orientation,
    children,
    ...rest
  }: Props = $props();

  let internalValue = $state(untrack(() => defaultValue));
  const currentValue = $derived(value === undefined ? internalValue : value);

  function handleValueChange(next: string) {
    if (value === undefined) internalValue = next;
    else value = next;
    onValueChange?.(next);
  }
</script>

<TabsPrimitive.Root {...rest} value={currentValue} onValueChange={handleValueChange} {orientation} data-component="tabs">
  {@render children?.()}
</TabsPrimitive.Root>
