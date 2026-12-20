<script setup lang="ts">
type StatusDotVariant = "neutral" | "info" | "success" | "warning" | "danger";

withDefaults(
  defineProps<{
    variant?: StatusDotVariant;
  }>(),
  { variant: "neutral" },
);
</script>

<template>
  <span data-component="status-dot" :data-variant="variant" aria-hidden="true"></span>
</template>
