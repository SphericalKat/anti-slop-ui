<script lang="ts">
import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  ref,
  type ComputedRef,
  type InjectionKey,
  type PropType,
  type VNode,
} from "vue";
import {
  SelectContent as RekaSelectContent,
  SelectItem as RekaSelectItem,
  SelectPortal,
  SelectRoot,
  SelectTrigger as RekaSelectTrigger,
  SelectViewport,
} from "reka-ui";

type SelectKitContext = {
  value: ComputedRef<string | undefined>;
  labels: ComputedRef<Map<string, string>>;
};

const selectKey: InjectionKey<SelectKitContext> = Symbol("anti-slop-select");

function chevronIcon(): VNode {
  return h(
    "svg",
    { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" },
    [
      h("path", {
        d: "M11 9.5L8 6.5L5 9.5",
        stroke: "currentColor",
        "stroke-width": "1",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }),
    ],
  );
}

function checkIcon(): VNode {
  return h(
    "svg",
    {
      width: 14,
      height: 14,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: "M3.53564 8.17857L6.39279 11.75L12.4642 4.25" })],
  );
}

// Reads the text of slot children, including component slots such as SelectItem labels.
function slotText(children: unknown): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children
      .map((child) => {
        if (typeof child === "string" || typeof child === "number") return String(child);
        if (child && typeof child === "object") return slotText((child as VNode).children);
        return "";
      })
      .join("");
  }
  if (children && typeof children === "object") {
    const slot = (children as Record<string, unknown>).default;
    if (typeof slot === "function") return slotText((slot as () => unknown)());
  }
  return "";
}

// Finds SelectItem values and labels in the slot tree so the trigger can show the
// selected label during SSR, before Reka UI mounts the items in the portal.
function collectLabels(nodes: unknown, labels: Map<string, string>): Map<string, string> {
  if (Array.isArray(nodes)) {
    for (const node of nodes) collectLabels(node, labels);
    return labels;
  }
  if (!nodes || typeof nodes !== "object") return labels;
  const vnode = nodes as VNode;
  if (vnode.type === SelectItem) {
    const value = vnode.props?.value;
    if (typeof value === "string") labels.set(value, slotText(vnode.children).trim());
    return labels;
  }
  const children = vnode.children;
  if (Array.isArray(children)) {
    collectLabels(children, labels);
  } else if (children && typeof children === "object") {
    const slot = (children as Record<string, unknown>).default;
    if (typeof slot === "function") collectLabels((slot as () => unknown)(), labels);
  }
  return labels;
}

const Select = defineComponent({
  name: "Select",
  inheritAttrs: false,
  props: {
    value: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    onValueChange: {
      type: Function as PropType<(value: string) => void>,
      default: undefined,
    },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    onOpenChange: {
      type: Function as PropType<(open: boolean) => void>,
      default: undefined,
    },
    disabled: Boolean,
    name: { type: String, default: undefined },
    required: Boolean,
  },
  setup(props, { slots }) {
    const localValue = ref<string | undefined>(props.defaultValue);
    const localOpen = ref(props.defaultOpen ?? false);
    const value = computed(() => (props.value !== undefined ? props.value : localValue.value));
    const open = computed(() => (props.open !== undefined ? props.open : localOpen.value));
    const labels = computed(() => collectLabels(slots.default?.() ?? [], new Map<string, string>()));
    provide(selectKey, { value, labels });

    function handleValueChange(next: unknown) {
      const nextValue = typeof next === "string" ? next : undefined;
      if (props.value === undefined) localValue.value = nextValue;
      if (nextValue !== undefined) props.onValueChange?.(nextValue);
    }

    function handleOpenChange(next: boolean) {
      if (props.open === undefined) localOpen.value = next;
      props.onOpenChange?.(next);
    }

    return () =>
      h(
        SelectRoot,
        {
          modelValue: value.value,
          open: open.value,
          disabled: props.disabled,
          name: props.name,
          required: props.required,
          "onUpdate:modelValue": handleValueChange,
          "onUpdate:open": handleOpenChange,
        },
        { default: () => slots.default?.() },
      );
  },
});

const SelectTrigger = defineComponent({
  name: "SelectTrigger",
  inheritAttrs: false,
  props: {
    appearance: {
      type: String as PropType<"base" | "small" | "large" | "inline">,
      default: "base",
    },
    invalid: Boolean,
    placeholder: { type: String, default: undefined },
  },
  setup(props, { attrs }) {
    const context = inject(selectKey, null);
    return () => {
      const current = context?.value.value;
      const label =
        (current !== undefined ? context?.labels.value.get(current) : undefined) ??
        props.placeholder ??
        "";
      return h(
        RekaSelectTrigger,
        {
          ...attrs,
          "data-component": "select",
          "data-appearance": props.appearance,
          "data-invalid": props.invalid ? "" : undefined,
        },
        {
          default: () => [
            h("span", { "data-slot": "select-value" }, [
              h("span", { "data-slot": "select-value-text" }, label),
            ]),
            h("span", { "data-slot": "select-chevron", "aria-hidden": "true" }, [chevronIcon()]),
          ],
        },
      );
    };
  },
});

const SelectContent = defineComponent({
  name: "SelectContent",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(SelectPortal, null, {
        default: () =>
          h(
            RekaSelectContent,
            {
              position: "popper",
              ...attrs,
              "data-component": "menu",
              "data-slot": "select-content",
            },
            {
              default: () =>
                h(SelectViewport, { "data-slot": "select-listbox" }, { default: () => slots.default?.() }),
            },
          ),
      });
  },
});

const SelectItem = defineComponent({
  name: "SelectItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: Boolean,
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        RekaSelectItem,
        {
          ...attrs,
          value: props.value,
          disabled: props.disabled,
          "data-component": "menu-item",
        },
        {
          default: ({ selected }: { selected: boolean }) => [
            h("span", { "data-slot": "menu-item-content" }, slots.default?.()),
            h(
              "span",
              {
                "data-slot": "menu-item-indicator",
                "aria-hidden": "true",
                ...(selected ? { "data-checked": "" } : {}),
              },
              [checkIcon()],
            ),
          ],
        },
      );
  },
});

export { SelectContent, SelectItem, SelectTrigger };
export default Select;
</script>
