<script lang="ts">
import { computed, defineComponent, h, ref, type PropType, type VNode } from "vue";

export type SegmentedOption = {
  value: string;
  label: string | VNode;
  disabled?: boolean;
};

export default defineComponent({
  name: "Segmented",
  inheritAttrs: false,
  props: {
    options: { type: Array as PropType<SegmentedOption[]>, required: true },
    value: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    onValueChange: {
      type: Function as PropType<(value: string) => void>,
      default: undefined,
    },
    label: { type: String, required: true },
  },
  setup(props, { attrs }) {
    const localValue = ref<string | undefined>(props.defaultValue);
    const selected = computed(() => (props.value !== undefined ? props.value : localValue.value));

    function choose(option: SegmentedOption) {
      if (option.disabled) return;
      if (props.value === undefined) localValue.value = option.value;
      props.onValueChange?.(option.value);
    }

    return () =>
      h(
        "div",
        {
          ...attrs,
          "data-component": "segmented",
          role: "group",
          "aria-label": props.label,
        },
        props.options.map((option) => {
          const isSelected = selected.value === option.value;
          return h(
            "button",
            {
              key: option.value,
              type: "button",
              "aria-pressed": isSelected ? "true" : "false",
              disabled: option.disabled ? true : undefined,
              "data-state": isSelected ? "pressed" : undefined,
              onClick: () => choose(option),
            },
            typeof option.label === "string" ? option.label : [option.label],
          );
        }),
      );
  },
});
</script>
