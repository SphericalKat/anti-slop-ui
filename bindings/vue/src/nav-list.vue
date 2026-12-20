<script setup lang="ts">
defineProps<{
  label: string;
}>();
</script>

<template>
  <nav data-component="nav-list" :aria-label="label">
    <slot />
  </nav>
</template>
