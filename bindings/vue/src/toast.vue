<script lang="ts">
import {
  defineComponent,
  h,
  mergeProps,
  type PropType,
} from "vue";
import {
  ToastProvider as RekaToastProvider,
  ToastRoot,
  ToastViewport,
} from "reka-ui";

type ToastVariant = "neutral" | "info" | "success" | "warning" | "danger";

const ToastProvider = defineComponent({
  name: "ToastProvider",
  setup(_, { slots }) {
    return () =>
      h(RekaToastProvider, null, {
        default: () => [
          slots.default?.(),
          h(ToastViewport, { "data-slot": "toast-viewport" }),
        ],
      });
  },
});

const Toast = defineComponent({
  name: "Toast",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<ToastVariant>, default: "neutral" },
    open: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    defaultOpen: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    onOpenChange: { type: Function as PropType<(open: boolean) => void>, default: undefined },
    duration: { type: Number as PropType<number | undefined>, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, attrs, emit }) {
    return () =>
      h(
        ToastRoot,
        mergeProps(attrs, {
          "data-component": "toast",
          role: "status",
          open: props.open,
          defaultOpen: props.defaultOpen,
          duration: props.duration,
          "onUpdate:open": (open: boolean) => {
            emit("update:open", open);
            props.onOpenChange?.(open);
          },
        }),
        {
          default: () => [
            h("span", {
              "data-component": "status-dot",
              "data-variant": props.variant,
              "aria-hidden": "true",
            }),
            h("span", null, slots.default?.()),
          ],
        },
      );
  },
});

export { ToastProvider, Toast };
export default ToastProvider;
</script>
