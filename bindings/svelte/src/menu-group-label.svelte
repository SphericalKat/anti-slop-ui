<script lang="ts">
  import { DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";

  let { children }: { children?: Snippet } = $props();
</script>

<DropdownMenu.Group>
  <DropdownMenu.GroupHeading data-slot="menu-group-label">{@render children?.()}</DropdownMenu.GroupHeading>
</DropdownMenu.Group>
