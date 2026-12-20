<script setup lang="ts">
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ButtonSize;
  }>(),
  { variant: "secondary", size: "md" },
);
</script>

<template>
  <button type="button" data-component="button" :data-variant="variant" :data-size="size">
    <slot />
  </button>
</template>
