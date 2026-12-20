<script setup lang="ts">
import { computed, useAttrs } from "vue";

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();
const rootAttrs = computed(() => {
  const root: Record<string, unknown> = {};
  if (attrs.class !== undefined) root.class = attrs.class;
  if (attrs.style !== undefined) root.style = attrs.style;
  return root;
});
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <label data-component="search" v-bind="rootAttrs">
    <span aria-hidden="true">⌕</span>
    <input v-bind="inputAttrs" type="search" />
  </label>
</template>
