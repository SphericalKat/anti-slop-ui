# Select

Select lets you choose one value from a closed list.
The kit has two renderings that share `data-component="select"`: a native `<select>` fallback and an enhanced `<button>` trigger built by `select.js` or by the framework bindings.
The native rules match `select[data-component="select"]` and the enhanced rules match `button[data-component="select"]`, so the two never collide.
Both match the invalid field rule `[data-component="field"][data-state="invalid"] [data-component="select"]`.

## Anatomy

### Native fallback

```html
<div data-component="field">
  <label data-slot="label" for="scheme">Color scheme</label>
  <select data-component="select" id="scheme" aria-label="Color scheme">
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
</div>
```

- The `<select>` element is the root.
  It carries `data-component="select"` and, for the inline shape, `data-appearance="inline"`.
- Native `<option>` children hold the choices.
- Without `select.js`, the native select works and keeps the native styles.
- Load `select.js` once with `defer` on every page that has a select.

### Enhanced trigger

`select.js` progressively enhances every `select[data-component="select"]`.
It hides the native select and inserts this markup after it.
Do not hand-write the enhanced nodes or the listbox popover.

```html
<button type="button" id="anti-slop-select-1-trigger" data-component="select" data-appearance="inline" role="combobox" aria-autocomplete="none" aria-haspopup="listbox" aria-expanded="false" aria-controls="anti-slop-select-1" aria-label="Color scheme">
  <span data-slot="select-value"><span data-slot="select-value-text">Light</span></span>
  <span data-slot="select-chevron" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M11 9.5L8 6.5L5 9.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </span>
</button>
<div data-component="menu" data-slot="select-content" role="presentation" hidden>
  <div id="anti-slop-select-1" data-slot="select-listbox" role="listbox" tabindex="-1">
    <div id="anti-slop-select-1-option-0" data-component="menu-item" role="option" aria-selected="true" data-selected>
      <div data-slot="menu-item-content">Light</div>
      <span data-slot="menu-item-indicator" aria-hidden="true" data-checked>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/></svg>
      </span>
    </div>
  </div>
</div>
```

- The trigger is a `<button>` with `data-component="select"`, `data-appearance`, `data-invalid` when invalid, `data-disabled` when disabled, and `data-expanded` while open.
- The trigger carries `role="combobox"`, `aria-autocomplete="none"`, `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls` pointing to the listbox id.
  While open it also carries `aria-activedescendant` pointing to the active option id.
- `[data-slot="select-value"]` is the flex value area.
  `[data-slot="select-value-text"]` holds the current option label and clips long text with an ellipsis.
- `[data-slot="select-chevron"]` holds the chevron SVG.
  Mark the slot `aria-hidden="true"`.
- The chevron SVG is 16 by 16 with viewBox `0 0 16 16`, `fill="none"`, and the path `M11 9.5L8 6.5L5 9.5` with `stroke="currentColor"`, `stroke-width="1"`, `stroke-linecap="round"`, and `stroke-linejoin="round"`.
- The list surface is `[data-component="menu"][data-slot="select-content"]`.
  It uses the menu surface styles in `menu.md`.
- `[data-slot="select-listbox"]` is the `role="listbox"` wrapper inside the surface.
  It has `tabindex="-1"` in `select.js`.
- Each option is `[data-component="menu-item"]` with `role="option"` and `aria-selected="true"` or `"false"`.
  The selected option also carries `data-selected`.
- Each option contains `[data-slot="menu-item-content"]` for its label and `[data-slot="menu-item-indicator"]` for the check SVG.
  The indicator is `aria-hidden="true"` and carries `data-checked` when the option is selected.
- The check SVG is 14 by 14 with viewBox `0 0 16 16`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1"`, round caps and joins, and the path `M3.53564 8.17857L6.39279 11.75L12.4642 4.25`.
- A disabled option carries `data-disabled` and `aria-disabled="true"`.

## Variants

`data-appearance` selects the shape of the enhanced trigger.

| `data-appearance` | Height | Padding | Width | Radius | Fill and shadow |
| --- | --- | --- | --- | --- | --- |
| `base` (default) | `var(--control-md)` (28px) | `0 6px 0 0` | 280px | `var(--radius-md)` (6px) | `var(--surface)` with `var(--elevation-input)` |
| `small` | `var(--control-sm)` (24px) | `0 6px 0 0` | 280px | `var(--radius-md)` (6px) | `var(--surface)` with `var(--elevation-input)` |
| `large` | `var(--control-lg)` (32px) | `0 8px 0 0` | 280px | `var(--radius-md)` (6px) | `var(--surface)` with `var(--elevation-input)` |
| `inline` | 24px | `4px 4px 4px 8px` | `fit-content`, `max-width: 100%` | `var(--radius-sm)` (4px) | `transparent` with `box-shadow: none` |

- The base enhanced trigger uses `position: relative`, `display: flex`, `align-items: center`, `gap: 8px`, `border: 0`, `outline: 1px solid transparent`, `outline-offset: -1px`, `background-color: var(--surface)`, `color: var(--ink)`, `box-shadow: var(--elevation-input)`, `text-align: start`, `cursor: pointer`, `user-select: none`, and `font: inherit`.
- The inline trigger sets `gap: 4px` and `outline: none`.
  It is the borderless settings trigger and shows text and a chevron.
- The native select has two shapes.
  The boxed default uses `min-width: 160px`, `height: var(--control-md)` (28px), `padding: 0 28px 0 8px`, `border: 0`, `border-radius: var(--radius-md)` (6px), `outline: 1px solid transparent`, `outline-offset: -1px`, `background-color: var(--surface)`, `color: var(--ink)`, `box-shadow: var(--elevation-input)`, `font-size: var(--text-base)`, and `line-height: var(--leading-base)`.
- The native inline shape uses `data-appearance="inline"`: `min-width: 0`, `height: 24px`, `padding: 4px 22px 4px 8px`, `border-radius: var(--radius-sm)` (4px), `background-color: transparent`, `box-shadow: none`, and `font-weight: var(--weight-label)`.
- The native fallback has no `small` or `large` shape in the stylesheet.
  Use the enhanced trigger or a framework select for those heights.

### Value and chevron slots

- `[data-slot="select-value"]` uses `display: flex`, `align-items: center`, `align-self: stretch`, `min-width: 0`, and `flex: 1 1 auto`.
- `[data-slot="select-value-text"]` uses `display: block`, `width: 100%`, `min-width: 0`, `overflow: hidden`, `padding: 0 0 0 8px`, `text-overflow: ellipsis`, `white-space: nowrap`, `color: var(--ink)`, `font-weight: var(--weight-body)`, `line-height: 16px`, and `letter-spacing: var(--tracking-control)`.
- In the inline trigger, `[data-slot="select-value-text"]` uses `padding: 0` and `font-weight: var(--weight-label)`.
- An invalid enhanced trigger sets `color: var(--state-danger-fg)` on `[data-slot="select-value-text"]`.
- `[data-slot="select-chevron"]` uses `display: inline-flex`, `align-items: center`, `justify-content: center`, `width: 24px`, `height: 24px`, `padding: 2px`, `border-radius: var(--radius-sm)` (4px), `color: var(--icon-muted)`, and `pointer-events: none`.
- The chevron SVG is 16px by 16px.
  At rest it uses `transform: rotate(180deg)`.
  While the trigger is expanded it uses `transform: rotate(0deg)`.
- In the inline trigger, `[data-slot="select-chevron"]` uses `width: 16px`, `height: 16px`, and `padding: 0`.
  Its SVG stays 16px by 16px.

## Sizes

- The select has no `size` attribute.
  Its heights come from `data-appearance`: `base` is 28px, `small` is 24px, `large` is 32px, and `inline` is 24px.
- The native fallback is 28px in the boxed shape and 24px in the inline shape.
- The value text keeps `line-height: 16px` at every appearance.

## States

### Enhanced trigger

- Rest: `var(--surface)` fill, `var(--elevation-input)` shadow, `var(--ink)` value text, and a chevron rotated 180 degrees.
- Hover on the inline trigger: `background-color: var(--overlay-hover)`.
- Hover on a boxed trigger that is not disabled and not invalid: `box-shadow: var(--elevation-input-hover)`, which layers `var(--overlay-hover)` over `var(--elevation-input)`.
- Open: `select.js` sets `data-expanded` and `aria-expanded="true"` on the trigger.
  Framework bindings expose `data-state="open"` from the headless library.
  The stylesheet accepts both.
- Open on the inline trigger: `background-color: var(--overlay-hover)`.
- Open on a boxed trigger that is not disabled and not invalid: `box-shadow: var(--elevation-input-hover)`.
- Open chevron: `transform: rotate(0deg)`.
- Focus-visible on a boxed trigger that is not disabled, invalid, or open: `outline-color: var(--focus)` with the base `1px` inset outline and `box-shadow: none`.
- Focus-visible on the inline trigger: `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Invalid: `data-invalid` sets `outline-color: var(--state-danger-fg)` and `box-shadow: none`.
  The value text uses `var(--state-danger-fg)`.
- Disabled: `data-disabled` sets `opacity: 0.5` and `cursor: not-allowed`.
- The stylesheet adds no transition to the select.

### Native fallback

- Rest: the boxed or inline shape applies.
- Focus-visible: `outline: 1px solid var(--focus)` with `outline-offset: -1px`.
- Invalid: `aria-invalid="true"`, or an ancestor `[data-component="field"][data-state="invalid"]`, sets `outline-color: var(--state-danger-fg)` and `box-shadow: none`.
- Disabled: `opacity: 0.5` and `cursor: not-allowed`.
- Hover has no rule on the native select.
  The browser keeps its native pointer behavior.

## Keyboard

### Native fallback

- The native select uses the browser's select keyboard behavior.
  The kit adds no keys.
- Tab moves focus to and from the select.
  Space or Alt+ArrowDown opens the list on most platforms.
  Arrow keys and typing move through the options.
  Enter confirms the choice.
  Escape closes the list.

### Enhanced trigger (`select.js`)

- Focus stays on the trigger.
  The script tracks the active option with `aria-activedescendant` and marks it with `data-highlighted`.
- Click on the trigger toggles the list.
  Opening one select closes any other open select.
- On open, the active option starts at the current selected option, or at the next enabled option when the selected option is disabled.
  The script scrolls the active option into view.
- ArrowDown and ArrowUp open a closed list and move the active option to the next or previous enabled option, wrapping at the ends.
- Home and End open a closed list and move the active option to the first or last enabled option, skipping disabled options.
- Enter and Space open a closed list.
  On an open list they choose the active option, set the native select value, dispatch a bubbling `change` event, close the list, and return focus to the trigger.
- Escape closes an open list and returns focus to the trigger.
- Typeahead: a printable character starts or extends a buffer, lowercased and reset after 500ms.
  The script chooses the first enabled option whose trimmed, lowercased text starts with the buffer.
- On an open list, pointer movement over an enabled option makes it active.
  Clicking an option chooses it.
  Pressing the pointer on an option does not take focus from the trigger.
- Tabbing away or moving focus outside the trigger and list closes the list.
  A click outside or a focus move outside closes the list.
  Blur closes the list when focus moves outside it.
- The list positions itself under the trigger with a 4px gap and matches the trigger width as its minimum width.
  It flips above the trigger when there is more room above.
  It repositions on resize, scroll, and visual viewport resize.
- The native select stays in the form.
  Its `change` event, form reset, and constraint validation still work.
  On an `invalid` event the script syncs its attributes and focuses the trigger.
  A `MutationObserver` re-renders the trigger when the listed attributes on the native select change.

### Framework select

- The React bindings use Radix UI Select, the Vue bindings use Reka UI Select, and the Svelte bindings use Bits UI Select.
- The headless library implements the WAI-ARIA select-only combobox pattern: a combobox trigger that controls a listbox, options with selected state, a highlighted option, typeahead, Arrow keys, Home and End, Enter or Space to choose, and Escape to close and return focus to the trigger.
- The library opens the list on click, Enter, Space, or ArrowDown.
  Arrow keys move the highlight, typeahead jumps by label, Enter chooses the highlighted option, and Escape or Tab closes the list.
- Controlled and uncontrolled use both work through `value`, `defaultValue`, and `onValueChange`, and through `open`, `defaultOpen`, and `onOpenChange`.

## Screen reader

### Native fallback

- The native select exposes the combobox or listbox role and the selected option text.
- Set `aria-label` or connect a `<label for="...">`.
  A required select exposes its required state.

### Enhanced trigger

- The trigger is `role="combobox"` with `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls` pointing to the listbox id.
- The listbox has `role="listbox"` and `tabindex="-1"`.
  The surface around it has `role="presentation"`.
- Each option has `role="option"`, `aria-selected`, and, when disabled, `aria-disabled="true"`.
- `aria-activedescendant` on the trigger names the active option while the list is open.
- The chevron and the option indicators are `aria-hidden="true"`.
  The option label text carries the name.
- `select.js` copies `aria-label`, `aria-describedby`, `aria-errormessage`, `aria-required`, and `aria-labelledby` from the native select to the trigger.
  It points each label's `for` at the trigger.
  If the select has no `aria-label` or `aria-labelledby`, it uses the first label's text as the trigger's `aria-label`.
- When the native select is invalid, the trigger gets `aria-invalid="true"` and `data-invalid`.
  When the native select is disabled, the trigger gets `disabled` and `data-disabled`.

### Framework select

- The headless library gives the trigger the combobox role and the expanded, controls, and disabled attributes.
  It gives the listbox and options their roles, selected state, and disabled state.
- The kit adds `data-invalid` to the trigger when `invalid` is true and sets `data-disabled` when the select is disabled.
  The library also emits its own state attributes.
- The content surface and viewport carry the kit slots so the shared menu styles apply.
  The library supplies the menu roles.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Select` | `value?`, `defaultValue?`, `onValueChange?`, `open?`, `defaultOpen?`, `onOpenChange?`, `disabled?`, `name?`, `required?`, `children` | Renders the library root with no extra DOM. |
| `SelectTrigger` | `appearance?: "base" \| "small" \| "large" \| "inline"` (default `"base"`), `invalid?`, `placeholder?`, `class`/`className`, attributes such as `id`, `aria-label`, and `aria-labelledby` | The library trigger as a `<button>` with `data-component="select"`, `data-appearance`, `data-invalid=""` when invalid, and `data-disabled` when disabled; contains `select-value` with `select-value-text` (current label or placeholder) and `select-chevron` with the chevron SVG. |
| `SelectContent` | `class`/`className`, `children` | The library portal and content with `data-component="menu"` and `data-slot="select-content"` on the surface, and `data-slot="select-listbox"` on the viewport or listbox wrapper. |
| `SelectItem` | `value: string`, `disabled?`, `children` (label) | The library item with `data-component="menu-item"`, a `menu-item-content` span, and a `menu-item-indicator` span that is always rendered with the 14px check SVG; the indicator carries `data-checked` when selected if the library does not expose `data-state="checked"`. |

- The bindings keep the library's own attributes, including `data-state="open"`, `data-state="checked"`, `data-highlighted`, and `data-disabled`.
  The stylesheet accepts `data-state="open"` wherever it accepts `data-expanded`, and `data-state="checked"` wherever it accepts `data-checked`.
- The indicator SVG is hidden by CSS unless the indicator has `data-checked` or `data-state="checked"`.
- When uncontrolled, the bindings keep local state so the kit attributes render deterministically on the server.
- `class` in Vue and Svelte, and `className` in React, are for layout only.
  Do not style the control with utility classes.

## When to use

- Use a select for a closed list of choices, such as a color scheme, an accent, or a status filter.
- Use the inline appearance for a settings row where the value reads as text and a chevron.
  Use a boxed appearance in forms.
- Use the native fallback for simple forms and pages that work without JavaScript.
  Load `select.js` when you want the enhanced trigger and listbox.
- Use a menu for action menus and a segmented control for two or three filters that stay visible.
- Do not hand-write the enhanced trigger or listbox nodes.
  The script or the framework bindings own them.
- Do not replace the chevron with another icon or rotate it with your own styles.
- Do not use `--accent` as text on the value.
  The value uses `--ink`, and an invalid value uses `--state-danger-fg`.
