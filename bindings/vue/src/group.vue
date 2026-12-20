<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: "default" | "compact";
  }>(),
  { size: "default" },
);
</script>

<template>
  <div data-component="group" :data-size="size === 'compact' ? 'compact' : undefined">
    <slot />
  </div>
</template>
