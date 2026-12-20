<script lang="ts">
  import { untrack } from "svelte";
  import { Switch } from "bits-ui";
  import type { SwitchRootProps } from "bits-ui";

  type Props = Omit<SwitchRootProps, "checked" | "onCheckedChange" | "child" | "children" | "class" | "value"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    value?: string;
    class?: string;
  };

  let {
    checked,
    defaultChecked = false,
    onCheckedChange,
    disabled = false,
    name,
    value,
    required = false,
    class: className,
    ...rest
  }: Props = $props();

  let internal = $state(untrack(() => defaultChecked));
  const current = $derived(checked ?? internal);

  function handleCheckedChange(next: boolean) {
    if (checked === undefined) internal = next;
    onCheckedChange?.(next);
  }
</script>

<Switch.Root
  data-component="switch"
  data-checked={current ? "" : undefined}
  checked={current}
  onCheckedChange={handleCheckedChange}
  {disabled}
  {name}
  {value}
  {required}
  class={className}
  {...rest}
>
  <span data-slot="switch-control">
    <span data-slot="switch-thumb"></span>
  </span>
</Switch.Root>
