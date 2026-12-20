<script lang="ts">
  import { onMount } from "svelte";
  import { Popover } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { PopoverContentProps } from "bits-ui";

  type Props = Omit<PopoverContentProps, "child" | "children"> & {
    children?: Snippet;
  };

  let { class: className, sideOffset, children, ...rest }: Props = $props();

  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
</script>

{#snippet content()}
  <Popover.Content {...rest} {sideOffset} data-component="popover" class={className}>
    {@render children?.()}
  </Popover.Content>
{/snippet}

{#if mounted}
  <Popover.Portal>
    {@render content()}
  </Popover.Portal>
{:else}
  {@render content()}
{/if}
