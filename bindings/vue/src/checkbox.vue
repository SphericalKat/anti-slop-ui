<script setup lang="ts">
import { computed, ref } from "vue";
import { CheckboxIndicator, CheckboxRoot } from "reka-ui";

const props = withDefaults(
  defineProps<{
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    disabled?: boolean;
    name?: string;
    value?: string;
    required?: boolean;
  }>(),
  { checked: undefined, defaultChecked: undefined },
);

const localChecked = ref(props.defaultChecked ?? false);
const isChecked = computed(() => props.checked ?? localChecked.value);

function handleUpdate(next: boolean | "indeterminate") {
  const checked = next === true;
  if (props.checked === undefined) localChecked.value = checked;
  props.onCheckedChange?.(checked);
}
</script>

<template>
  <CheckboxRoot
    :model-value="isChecked"
    :disabled="disabled"
    :name="name"
    :value="value"
    :required="required"
    data-component="checkbox"
    :data-checked="isChecked ? '' : undefined"
    @update:modelValue="handleUpdate"
  >
    <span data-slot="checkbox-control">
      <CheckboxIndicator force-mount data-slot="checkbox-indicator">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1"
          aria-hidden="true"
        >
          <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25" />
        </svg>
      </CheckboxIndicator>
    </span>
    <span v-if="$slots.default"><slot /></span>
  </CheckboxRoot>
</template>
