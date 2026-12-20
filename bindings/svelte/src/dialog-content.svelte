<script lang="ts">
  import { onMount } from "svelte";
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { DialogContentProps } from "bits-ui";

  type Props = Omit<DialogContentProps, "child" | "children"> & {
    children?: Snippet;
  };

  let { class: className, children, ...rest }: Props = $props();

  let mounted = $state(false);
  onMount(() => {
    mounted = true;
  });
</script>

{#snippet content()}
  <Dialog.Overlay data-slot="dialog-overlay" />
  <Dialog.Content {...rest} data-component="dialog" class={className}>
    {@render children?.()}
  </Dialog.Content>
{/snippet}

{#if mounted}
  <Dialog.Portal>
    {@render content()}
  </Dialog.Portal>
{:else}
  {@render content()}
{/if}
