<script lang="ts">
import {
  defineComponent,
  h,
  mergeProps,
  type PropType,
} from "vue";
import {
  DialogClose as RekaDialogClose,
  DialogContent as RekaDialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle as RekaDialogTitle,
  DialogTrigger as RekaDialogTrigger,
} from "reka-ui";

const Dialog = defineComponent({
  name: "Dialog",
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
        DialogRoot,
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

const DialogTrigger = defineComponent({
  name: "DialogTrigger",
  setup(_, { slots }) {
    return () => h(RekaDialogTrigger, { asChild: true }, { default: () => slots.default?.() });
  },
});

const DialogClose = defineComponent({
  name: "DialogClose",
  setup(_, { slots }) {
    return () => h(RekaDialogClose, { asChild: true }, { default: () => slots.default?.() });
  },
});

const DialogContent = defineComponent({
  name: "DialogContent",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () =>
      h(DialogPortal, null, {
        default: () => [
          h(DialogOverlay, { "data-slot": "dialog-overlay" }),
          h(RekaDialogContent, mergeProps(attrs, { "data-component": "dialog" }), {
            default: () => slots.default?.(),
          }),
        ],
      });
  },
});

const DialogHeader = defineComponent({
  name: "DialogHeader",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { "data-slot": "header" }), slots.default?.());
  },
});

const DialogTitle = defineComponent({
  name: "DialogTitle",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () =>
      h(RekaDialogTitle, mergeProps(attrs, { "data-slot": "title" }), {
        default: () => slots.default?.(),
      });
  },
});

const DialogBody = defineComponent({
  name: "DialogBody",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { "data-slot": "body" }), slots.default?.());
  },
});

const DialogFooter = defineComponent({
  name: "DialogFooter",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { "data-slot": "footer" }), slots.default?.());
  },
});

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter };
export default Dialog;
</script>
