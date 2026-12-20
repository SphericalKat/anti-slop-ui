<script lang="ts">
  import { untrack } from "svelte";
  import type { Snippet } from "svelte";

  type Option = { value: string; label: string | Snippet; disabled?: boolean };

  type Props = {
    options: Option[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    label: string;
    class?: string;
  };

  let { options, value, defaultValue = "", onValueChange, label, class: className }: Props = $props();

  let internal = $state(untrack(() => defaultValue));
  const current = $derived(value ?? internal);

  function select(next: string) {
    if (value === undefined) internal = next;
    onValueChange?.(next);
  }

  function isSelected(candidate: string) {
    return current === candidate;
  }
</script>

<div data-component="segmented" role="group" aria-label={label} class={className}>
  {#each options as option (option.value)}
    <button
      type="button"
      aria-pressed={isSelected(option.value) ? "true" : "false"}
      disabled={option.disabled}
      data-state={isSelected(option.value) ? "pressed" : undefined}
      onclick={() => select(option.value)}
    >
      {#if typeof option.label === "string"}
        {option.label}
      {:else}
        {@render option.label()}
      {/if}
    </button>
  {/each}
</div>
