<script setup lang="ts">
import { computed, ref } from "vue";
import { SwitchRoot, SwitchThumb } from "reka-ui";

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

function handleUpdate(next: boolean) {
  if (props.checked === undefined) localChecked.value = next;
  props.onCheckedChange?.(next);
}
</script>

<template>
  <SwitchRoot
    :model-value="isChecked"
    :disabled="disabled"
    :name="name"
    :value="value"
    :required="required"
    data-component="switch"
    :data-checked="isChecked ? '' : undefined"
    @update:modelValue="handleUpdate"
  >
    <span data-slot="switch-control">
      <SwitchThumb data-slot="switch-thumb" />
    </span>
  </SwitchRoot>
</template>
