<script setup lang="ts">
import { computed, useSlots } from "vue";

withDefaults(
  defineProps<{
    size?: "sm" | "md" | "lg";
    invalid?: boolean;
  }>(),
  { size: "md", invalid: false },
);

const slots = useSlots();
const content = computed(() =>
  (slots.default?.() ?? [])
    .map((node) => {
      if (typeof node === "string" || typeof node === "number") return String(node);
      return typeof node.children === "string" ? node.children : "";
    })
    .join(""),
);
</script>

<template>
  <textarea
    data-component="textarea"
    :data-size="size"
    :aria-invalid="invalid ? 'true' : undefined"
  >{{ content }}</textarea>
</template>
