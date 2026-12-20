<script setup lang="ts">
type IconButtonVariant = "ghost" | "secondary" | "muted";
type IconButtonSize = "sm" | "md" | "lg";

withDefaults(
  defineProps<{
    variant?: IconButtonVariant;
    size?: IconButtonSize;
    label: string;
  }>(),
  { variant: "ghost", size: "md" },
);
</script>

<template>
  <button
    type="button"
    data-component="icon-button"
    :data-variant="variant"
    :data-size="size"
    :aria-label="label"
  >
    <slot />
  </button>
</template>
