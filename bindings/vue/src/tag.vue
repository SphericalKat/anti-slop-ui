<script setup lang="ts">
type TagVariant = "neutral" | "info" | "success" | "warning" | "danger";

withDefaults(
  defineProps<{
    variant?: TagVariant;
  }>(),
  { variant: "neutral" },
);
</script>

<template>
  <span data-component="tag" :data-variant="variant"><slot /></span>
</template>
