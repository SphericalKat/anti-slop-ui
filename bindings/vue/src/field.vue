<script lang="ts">
import { defineComponent, h } from "vue";

export const FieldLabel = defineComponent({
  name: "FieldLabel",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h("label", { ...attrs, "data-slot": "label" }, slots.default?.());
  },
});

export const FieldHint = defineComponent({
  name: "FieldHint",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h("p", { ...attrs, "data-slot": "hint" }, slots.default?.());
  },
});

export const FieldError = defineComponent({
  name: "FieldError",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h("p", { ...attrs, "data-slot": "error" }, slots.default?.());
  },
});
</script>

<script setup lang="ts">
defineProps<{ state?: "invalid" }>();
</script>

<template>
  <div data-component="field" :data-state="state">
    <slot />
  </div>
</template>
