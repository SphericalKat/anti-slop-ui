<script lang="ts">
import {
  defineComponent,
  h,
  mergeProps,
  type PropType,
} from "vue";
import {
  PopoverContent as RekaPopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger as RekaPopoverTrigger,
} from "reka-ui";

const Popover = defineComponent({
  name: "Popover",
  props: {
    open: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    defaultOpen: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    onOpenChange: { type: Function as PropType<(open: boolean) => void>, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit }) {
    return () =>
      h(
        PopoverRoot,
        {
          open: props.open,
          defaultOpen: props.defaultOpen,
          "onUpdate:open": (open: boolean) => {
            emit("update:open", open);
            props.onOpenChange?.(open);
          },
        },
        { default: () => slots.default?.() },
      );
  },
});

const PopoverTrigger = defineComponent({
  name: "PopoverTrigger",
  setup(_, { slots }) {
    return () => h(RekaPopoverTrigger, { asChild: true }, { default: () => slots.default?.() });
  },
});

const PopoverContent = defineComponent({
  name: "PopoverContent",
  inheritAttrs: false,
  props: {
    sideOffset: { type: Number as PropType<number | undefined>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(PopoverPortal, null, {
        default: () =>
          h(
            RekaPopoverContent,
            mergeProps(attrs, { "data-component": "popover", sideOffset: props.sideOffset }),
            { default: () => slots.default?.() },
          ),
      });
  },
});

export { Popover, PopoverTrigger, PopoverContent };
export default Popover;
</script>
