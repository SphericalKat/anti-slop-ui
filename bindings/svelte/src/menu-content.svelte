<script lang="ts">
  import { onMount } from "svelte";
  import { DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DropdownMenuContentProps } from "bits-ui";

  type Props = Omit<DropdownMenuContentProps, "child" | "children"> & {
    children?: Snippet;
  };

  let { class: className, sideOffset, children, ...rest }: Props = $props();

  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
</script>

{#snippet content()}
  <DropdownMenu.Content {...rest} {sideOffset} data-component="menu" class={className}>
    {@render children?.()}
  </DropdownMenu.Content>
{/snippet}

{#if mounted}
  <DropdownMenu.Portal>
    {@render content()}
  </DropdownMenu.Portal>
{:else}
  {@render content()}
{/if}
