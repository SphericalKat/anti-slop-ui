<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    invalid?: boolean;
  }>(),
  { size: "md", invalid: false },
);
</script>

<template>
  <input
    data-component="input"
    :data-size="size"
    :aria-invalid="invalid ? 'true' : undefined"
  />
</template>
