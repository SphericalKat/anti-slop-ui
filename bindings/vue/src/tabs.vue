<script lang="ts">
import {
  defineComponent,
  h,
  mergeProps,
  type PropType,
} from "vue";
import {
  TabsContent as RekaTabsContent,
  TabsList as RekaTabsList,
  TabsRoot,
  TabsTrigger as RekaTabsTrigger,
} from "reka-ui";

const Tabs = defineComponent({
  name: "Tabs",
  inheritAttrs: false,
  props: {
    value: { type: String as PropType<string | undefined>, default: undefined },
    defaultValue: { type: String as PropType<string | undefined>, default: undefined },
    onValueChange: { type: Function as PropType<(value: string) => void>, default: undefined },
    orientation: { type: String as PropType<"horizontal" | "vertical">, default: "horizontal" },
  },
  emits: {
    "update:value": (value: string) => typeof value === "string",
    "update:modelValue": (value: string) => typeof value === "string",
  },
  setup(props, { slots, attrs, emit }) {
    return () =>
      h(
        TabsRoot,
        mergeProps(attrs, {
          "data-component": "tabs",
          modelValue: props.value,
          defaultValue: props.defaultValue,
          orientation: props.orientation,
          "onUpdate:modelValue": (next: string | number) => {
            const value = String(next);
            emit("update:value", value);
            emit("update:modelValue", value);
            props.onValueChange?.(value);
          },
        }),
        { default: () => slots.default?.() },
      );
  },
});

const TabsList = defineComponent({
  name: "TabsList",
  inheritAttrs: false,
  props: {
    label: { type: String as PropType<string | undefined>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        RekaTabsList,
        mergeProps(attrs, { "data-slot": "list", "aria-label": props.label }),
        { default: () => slots.default?.() },
      );
  },
});

const TabsTrigger = defineComponent({
  name: "TabsTrigger",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        RekaTabsTrigger,
        { ...attrs, "data-slot": "tab", value: props.value },
        { default: () => slots.default?.() },
      );
  },
});

const TabsContent = defineComponent({
  name: "TabsContent",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(RekaTabsContent, { ...attrs, value: props.value }, {
        default: () => slots.default?.(),
      });
  },
});

export { Tabs, TabsList, TabsTrigger, TabsContent };
export default Tabs;
</script>
