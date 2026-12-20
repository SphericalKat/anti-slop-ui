<script lang="ts">
import {
  defineComponent,
  h,
  mergeProps,
  ref,
  watch,
  type PropType,
} from "vue";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";

const MENU_CHECK_PATH = "M3.53564 8.17857L6.39279 11.75L12.4642 4.25";

function checkIcon() {
  return h(
    "svg",
    {
      width: "14",
      height: "14",
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: MENU_CHECK_PATH })],
  );
}

const Menu = defineComponent({
  name: "Menu",
  props: {
    open: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    defaultOpen: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    onOpenChange: { type: Function as PropType<(open: boolean) => void>, default: undefined },
    dir: { type: String as PropType<"ltr" | "rtl" | undefined>, default: undefined },
  },
  emits: {
    "update:open": (open: boolean) => typeof open === "boolean",
  },
  setup(props, { slots, emit }) {
    return () =>
      h(
        DropdownMenuRoot,
        {
          open: props.open,
          defaultOpen: props.defaultOpen,
          dir: props.dir,
          "onUpdate:open": (open: boolean) => {
            emit("update:open", open);
            props.onOpenChange?.(open);
          },
        },
        { default: () => slots.default?.() },
      );
  },
});

const MenuTrigger = defineComponent({
  name: "MenuTrigger",
  setup(_, { slots }) {
    return () => h(DropdownMenuTrigger, { asChild: true }, { default: () => slots.default?.() });
  },
});

const MenuContent = defineComponent({
  name: "MenuContent",
  inheritAttrs: false,
  props: {
    sideOffset: { type: Number as PropType<number | undefined>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(DropdownMenuPortal, null, {
        default: () =>
          h(
            DropdownMenuContent,
            mergeProps(attrs, { "data-component": "menu", sideOffset: props.sideOffset }),
            { default: () => slots.default?.() },
          ),
      });
  },
});

const MenuItem = defineComponent({
  name: "MenuItem",
  inheritAttrs: false,
  props: {
    disabled: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    onSelect: { type: Function as PropType<(event: Event) => void>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        DropdownMenuItem,
        mergeProps(attrs, {
          "data-component": "menu-item",
          disabled: props.disabled,
          onSelect: (event: Event) => props.onSelect?.(event),
        }),
        {
          default: () => [h("span", { "data-slot": "menu-item-content" }, slots.default?.())],
        },
      );
  },
});

const MenuCheckboxItem = defineComponent({
  name: "MenuCheckboxItem",
  inheritAttrs: false,
  props: {
    checked: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    defaultChecked: { type: Boolean as PropType<boolean | undefined>, default: false },
    onCheckedChange: { type: Function as PropType<(checked: boolean) => void>, default: undefined },
    disabled: { type: Boolean as PropType<boolean | undefined>, default: undefined },
  },
  emits: {
    "update:checked": (checked: boolean) => typeof checked === "boolean",
  },
  setup(props, { slots, attrs, emit }) {
    const local = ref(props.checked ?? props.defaultChecked ?? false);
    watch(
      () => props.checked,
      (checked) => {
        if (checked !== undefined) local.value = checked;
      },
    );
    const isChecked = () => (props.checked !== undefined ? props.checked : local.value);
    const update = (next: boolean) => {
      if (props.checked === undefined) local.value = next;
      emit("update:checked", next);
      props.onCheckedChange?.(next);
    };
    return () =>
      h(
        DropdownMenuCheckboxItem,
        mergeProps(attrs, {
          "data-component": "menu-item",
          disabled: props.disabled,
          modelValue: isChecked(),
          "onUpdate:modelValue": update,
        }),
        {
          default: (slotProps: { checked: boolean | "indeterminate" }) => [
            h("span", { "data-slot": "menu-item-content" }, slots.default?.()),
            h(
              "span",
              {
                "data-slot": "menu-item-indicator",
                "data-checked": slotProps.checked === true ? "" : undefined,
                "aria-hidden": "true",
              },
              [checkIcon()],
            ),
          ],
        },
      );
  },
});

const MenuGroupLabel = defineComponent({
  name: "MenuGroupLabel",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () =>
      h(DropdownMenuLabel, mergeProps(attrs, { "data-slot": "menu-group-label" }), {
        default: () => slots.default?.(),
      });
  },
});

// Presentational menu parts for SSR parity. Not exported from the package entry.
export const MenuView = defineComponent({
  name: "MenuView",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () =>
      h("div", mergeProps(attrs, { "data-component": "menu", "data-slot": "select-content" }), [
        h("div", { "data-slot": "select-listbox", role: "listbox" }, slots.default?.()),
      ]);
  },
});

export const MenuViewItem = defineComponent({
  name: "MenuViewItem",
  inheritAttrs: false,
  props: {
    selected: { type: Boolean, default: false },
    highlighted: { type: Boolean, default: false },
  },
  setup(props, { slots, attrs }) {
    return () =>
      h(
        "div",
        mergeProps(attrs, {
          "data-component": "menu-item",
          role: "option",
          "data-selected": props.selected ? "" : undefined,
          "data-highlighted": props.highlighted ? "" : undefined,
        }),
        [
          h("div", { "data-slot": "menu-item-content" }, slots.default?.()),
          h(
            "span",
            {
              "data-slot": "menu-item-indicator",
              "data-checked": props.selected ? "" : undefined,
              "aria-hidden": "true",
            },
            [checkIcon()],
          ),
        ],
      );
  },
});

export { Menu, MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuGroupLabel };
export default Menu;
</script>
