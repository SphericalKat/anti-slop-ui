# Menu

A menu is a floating surface that lists actions or options.
Use it for dropdown action menus, picker panels, and the list inside a select.
The kit styles the surface, items, group labels, and indicators through `data-component` and `data-slot` attributes.
The headless libraries supply open state, positioning, and keyboard behavior.

## Anatomy

### Surface and select content

```html
<div data-component="menu" data-slot="select-content">
  <div data-slot="select-listbox" role="listbox" aria-label="Status">
    <div data-component="menu-item" role="option" aria-selected="true" data-selected data-highlighted>
      <div data-slot="menu-item-content">Open</div>
      <span data-slot="menu-item-indicator" data-checked aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>
      </span>
    </div>
    <div data-component="menu-item" role="option" aria-selected="false">
      <div data-slot="menu-item-content">Matched</div>
      <span data-slot="menu-item-indicator" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>
      </span>
    </div>
  </div>
</div>
```

- `[data-component="menu"]` is the menu surface.
  It uses `box-sizing: border-box`, `display: flex`, `flex-direction: column`, `align-items: stretch`, `min-width: 160px`, `padding: 2px`, `border-radius: var(--radius-md)` (6px), `background: var(--surface-menu)`, and `box-shadow: var(--elevation-floating)`.
- `[data-component="menu"][data-slot="select-content"]` is the select list surface.
  It adds `max-width: 23rem`, `padding: 0`, `overflow: hidden`, and `background: var(--surface-menu)`.
- `[data-slot="select-listbox"]` is the listbox wrapper inside the select surface.
  It uses `box-sizing: border-box`, `display: flex`, `flex-direction: column`, `align-items: stretch`, `margin: 0`, `padding: 4px`, `min-width: 0`, `width: 100%`, `max-height: inherit`, and `overflow: auto`.
- Consecutive children of `[data-slot="select-listbox"]` that are not `role="presentation"` get `margin-top: 2px` between them.
- In an action menu the surface takes `role="menu"` and the items take `role="menuitem"`, `role="menuitemcheckbox"`, or `role="menuitemradio"`.
  The headless library sets those roles.
- In a select or picker view the surface holds `role="listbox"` with `role="option"` children.
  `select.js` puts `role="presentation"` on the surface and `role="listbox"` with `tabindex="-1"` on the listbox.
  The framework bindings put `data-slot="select-listbox"` on the library viewport or listbox wrapper.
- `select.js` sets the `hidden` attribute on the closed surface.
  The global `[hidden]` rule hides it.

### Menu item

- `[data-component="menu-item"]` is the item root.
  It uses `box-sizing: border-box`, `display: flex`, `flex-shrink: 0`, `flex-direction: row`, `align-items: center`, `gap: 8px`, `height: 28px`, `min-height: 28px`, `padding: 0 6px 0 12px`, `border: 0`, `border-radius: var(--radius-sm)` (4px), `background: transparent`, `color: var(--ink)`, `font-size: var(--text-base)` (13px), `line-height: 16px`, `text-align: start`, `cursor: default`, and `user-select: none`.
- `[data-slot="menu-item-content"]` holds the label.
  It uses `display: flex`, `flex: 1 1 auto`, `align-items: center`, `min-width: 0`, `gap: 8px`, `font-size: var(--text-base)` (13px), `font-weight: var(--weight-body)` (440), `line-height: 16px`, and `letter-spacing: var(--tracking-control)`.
- `[data-slot="menu-item-indicator"]` holds the check icon.
  It uses `display: inline-flex`, `align-items: center`, `justify-content: center`, `flex: none`, `width: 16px`, `height: 16px`, and `color: var(--icon-base)`.
  Inside a menu item it adds `margin-left: auto`.
- Render the indicator on every option, including unchecked ones.
  The rule `[data-slot="menu-item-indicator"]:not([data-checked], [data-state="checked"]) svg { visibility: hidden; }` hides the icon until the item is checked.
- The indicator icon is OpenCode's check mark: a 14 by 14 SVG with viewBox `0 0 16 16`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, and the path `M3.53564 8.17857L6.39279 11.75L12.4642 4.25`.
  Mark it `aria-hidden="true"`.
- `select.js` marks the selected item's indicator with `data-checked`.
  Framework checkbox items set `data-checked` when checked; the library's `data-state="checked"` is also accepted.
- The legacy `.opt` class shares the `menu-item` base and highlight rules for the `.pop` picker.
  `.opt[aria-selected="true"]::after` adds a CSS checkmark for that picker only.
  `[data-component="menu-item"]` has no `::after` checkmark; it uses the indicator slot.

### Menu group label

- `[data-component="menu-group-label"]` and `[data-slot="menu-group-label"]` style the group label.
  The rule uses `display: flex`, `align-items: center`, `height: 28px`, `padding: 0 12px`, `color: var(--ink-faint)`, `font-size: var(--text-sm)` (12px), `line-height: var(--leading-sm)` (18px), and `font-weight: var(--weight-label)` (530).
- OpenCode draws this label at 11px.
  The kit uses 12px through `var(--text-sm)` and `var(--leading-sm)`.
  This is the only allowed visual deviation from OpenCode.

## Variants

- Menu surface: the plain `[data-component="menu"]` surface for action menus and pickers, and `[data-component="menu"][data-slot="select-content"]` for the select list.
- Menu item: a plain action item, or an item with the indicator slot for a selected option or a checkbox or radio item.
- The legacy `.opt` picker option and the `.pop` picker panel belong to the app shell.
  Use the kit attributes in your own markup.

## Sizes

- Menu has one size.
  The surface is at least 160px wide with 2px padding.
  The select surface is at most 23rem wide with no padding.
  The listbox adds 4px padding.
- Each item is 28px high with 12px inline padding at the start and 6px at the end.
  The content slot takes the remaining width.
  The indicator is 16px square and holds the 14px check SVG.
- The group label is 28px high with 12px inline padding.
- The menu has no size attribute.
  Do not scale the surface or items.

## States

- Item rest: `background: transparent` and `color: var(--ink)`.
- Item hover, selected, or highlighted: `[data-component="menu-item"]:hover`, `[data-component="menu-item"][aria-selected="true"]`, `[data-component="menu-item"][data-highlighted]`, and the matching `.opt` selectors use `background: var(--overlay-hover)`.
- Item disabled: `[data-component="menu-item"][data-disabled]` uses `pointer-events: none` and `opacity: 0.5`.
- Indicator unchecked: the SVG is hidden with `visibility: hidden`.
  Checked: the SVG is visible in `var(--icon-base)`.
- Group label: static `var(--ink-faint)` text.
- Open: the headless library shows the surface and sets `data-state="open"`.
  `select.js` removes the `hidden` attribute and sets `data-expanded` on the trigger.
  The kit adds no open style to the surface.
- Focus-visible: the kit adds no menu-item focus rule.
  Focusable items take the global ring, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
  The active item takes `var(--overlay-hover)` through `data-highlighted`.
- The kit adds no transition or animation to the menu.

## Keyboard

- A plain HTML menu has no built-in behavior.
  The framework bindings use Radix UI DropdownMenu in React, Reka UI DropdownMenu in Vue, and Bits UI DropdownMenu in Svelte.
- The headless library implements the WAI-ARIA menu button pattern.
- The trigger opens the menu with Enter, Space, or ArrowDown.
  ArrowUp opens it with focus on the last item.
  A click opens it.
- Focus moves into the menu to the first enabled item.
  ArrowDown and ArrowUp move focus between enabled items and wrap at the ends.
  Home and End move to the first and last enabled item where the library implements them.
- Typeahead moves focus to the next item whose label starts with the typed characters.
- Enter and Space activate the focused item.
  On a checkbox item they toggle the checked state.
  On a radio item they select it.
- Escape closes the menu and returns focus to the trigger.
  Tab closes the menu and moves focus on.
  A click outside closes the menu.
- Pointer movement over an enabled item highlights it.
  Disabled items are skipped by focus and pointer activation.
- The internal presentational menu view parts are static markup for parity.
  They have no keyboard behavior.

## Screen reader

- The library gives the content `role="menu"` and names it from the trigger with `aria-labelledby` or from `aria-label`.
- The trigger carries `aria-haspopup="menu"` and `aria-expanded` from the library.
- Items expose `role="menuitem"`, `role="menuitemcheckbox"`, or `role="menuitemradio"`.
  A checkbox or radio item exposes `aria-checked`.
  A disabled item exposes `aria-disabled="true"`.
- Group labels name or introduce their items through the library's group markup.
  The kit adds the `menu-group-label` slot for the visual style.
- The indicator SVG is `aria-hidden="true"`.
  The checked state comes from `aria-checked`, not from the icon.
- In select content the listbox exposes `role="listbox"` and each item exposes `role="option"` with `aria-selected`.
  See `select.md` for the select semantics.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Menu` | `open?`, `defaultOpen?`, `onOpenChange?`, `dir?`, `children` | The library dropdown menu root with no extra DOM. |
| `MenuTrigger` | Native attributes of the trigger, `children` (one focusable child such as `<Button>`) | The library trigger composed around its single child with `asChild` in React, `as-child` in Vue, or the `child` snippet in Svelte, with no extra wrapper element. |
| `MenuContent` | `class`/`className`, `sideOffset?`, `children` | The library portal and content with `data-component="menu"` on the content surface. |
| `MenuItem` | `disabled?`, `onSelect?`, `class`/`className`, `children` | The library item with `data-component="menu-item"` and `<span data-slot="menu-item-content">{children}</span>`. |
| `MenuCheckboxItem` | `checked?`, `defaultChecked?`, `onCheckedChange?`, `disabled?`, `class`/`className`, `children` | The library checkbox item with `data-component="menu-item"`, a `menu-item-content` span, and a `menu-item-indicator` span that is always rendered with the 14px check SVG; the indicator carries `data-checked` when checked. |
| `MenuGroupLabel` | `children` | The library group label with `data-slot="menu-group-label"`. |

- The library emits `data-highlighted`, `data-disabled`, and `data-state` on items.
  The stylesheet accepts them.
- Each package also keeps internal presentational menu view parts for the parity adapter.
  They render the surface with `data-slot="select-content"`, a listbox wrapper with `data-slot="select-listbox"` and `role="listbox"`, and items with `role="option"`, `aria-selected`, `data-selected`, `data-highlighted`, and the content and indicator slots.
  The parts are not exported from the package entry point.
- Controlled and uncontrolled use both work through `open`, `defaultOpen`, and `onOpenChange`.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a menu for a short list of actions on an object, such as "Open vendor", "Copy ID", or "Archive".
- Use a popover for a panel that holds a search well and menu items, and a select for a form value.
- Group related items under a group label and keep each label to one or two words.
- Use the indicator slot for the selected option.
  Do not add your own checkmark or use the legacy `::after` checkmark on a kit menu item.
- Do not use a menu as page navigation.
  Use a nav list for sidebar and settings links.
- Do not put colored letter avatars, emoji, or decorative icons in menu items.
- Do not use the menu surface as a general card.
  Use a dialog for forms and confirmations.
