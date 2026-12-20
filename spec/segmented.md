# Segmented control

A segmented control is a row of buttons that filters a view, with one option active at a time.
Use it for two or three filters that stay visible.
The root is a `<div>` with `data-component="segmented"`.

## Anatomy

```html
<div data-component="segmented" role="group" aria-label="Show">
  <button type="button" aria-pressed="true">Open</button>
  <button type="button" aria-pressed="false">Matched</button>
  <button type="button" aria-pressed="false">All</button>
</div>
```

- The `<div>` with `data-component="segmented"` is the root.
  It carries `role="group"` and `aria-label`.
- The buttons are native `<button type="button">` children.
  Each carries `aria-pressed="true"` or `"false"`.
- In the framework bindings a selected button also carries `data-state="pressed"`.
  The kit CSS reads `aria-pressed="true"` for the selected style.
- The `.seg` class is an alias for the root.
  `.seg button` matches the buttons.

## Variants

- Segmented has one visual style.
  It shares that style with the tabs list.
  It has no variant attribute.
- The buttons sit in a row with `gap: 2px`.

## Sizes

- The root uses `display: inline-flex`, `align-items: center`, and `gap: 2px`.
- Each button uses `min-height: 26px`, `padding: 0 10px`, `border: 0`, `border-radius: var(--radius-md)` (6px), `background: transparent`, `color: var(--ink-muted)`, `font-size: var(--text-base)` (13px), `line-height: var(--leading-base)` (20px), and `font-weight: var(--weight-body)` (440).
- Segmented has no size attribute.
  The kit defines no other heights.

## States

- Rest: transparent fill and `var(--ink-muted)` text.
- Hover: `color: var(--ink)` and `background-color: var(--overlay-hover)`.
- Selected: a button with `aria-pressed="true"` uses `background-color: var(--accent-selected)`, `color: var(--ink)`, and `font-weight: var(--weight-label)` (530).
  The selected rule comes after the hover rule, so the selected fill stays on hover.
- Pressed: the active press of a native button has no extra kit rule.
  The selected style is the pressed look.
- Focus-visible: the global ring on native buttons, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: the button carries the native `disabled` attribute, which removes it from the tab order and blocks activation.
  The kit adds no disabled opacity rule for segmented buttons.
- Invalid, checked, and open do not apply.
  Segmented uses `aria-pressed`, not `aria-checked` or `aria-selected`.
- The kit adds no transition to segmented buttons.

## Keyboard

- The control is a row of native buttons.
  Tab and Shift+Tab move through each button in source order.
  The kit adds no roving tabindex and no arrow-key handling.
- Enter activates the focused button on keydown.
  Space activates it on keyup.
- A disabled button is skipped by Tab and does not activate.
- Your `onValueChange` handler updates the selected value, and the bindings update `aria-pressed`.

## Screen reader

- The root is a group with an accessible name from `aria-label`.
  Pass the `label` prop in the framework bindings.
- Each button exposes the button role, its label text, and its pressed state from `aria-pressed`.
- `data-state="pressed"` is a styling and state marker.
  Assistive technology reads `aria-pressed`.
- A disabled button exposes its disabled state through `disabled`.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `options` | `{ value: string; label: string \| ReactNode; disabled?: boolean }[]` | required | The buttons to render. |
| `value` | `string` | | Controlled selected value. |
| `defaultValue` | `string` | | Initial selected value when uncontrolled. |
| `onValueChange` | `(value: string) => void` | | Called when you choose an option. |
| `label` | `string` | required | Becomes `aria-label` on the group. |
| `class`/`className` | `string` | | Layout only. |

- The bindings render `<div data-component="segmented" role="group" aria-label={label}>` with one `<button type="button">` per option.
- Each button renders `aria-pressed={selected ? "true" : "false"}`, `disabled={option.disabled}`, and `data-state={selected ? "pressed" : undefined}`.
- When uncontrolled, the bindings keep local state so `aria-pressed` and `data-state` render deterministically on the server.
- The bindings render native buttons and add no headless library.
- The bindings do not add roving tabindex or arrow-key movement.
  Native buttons handle Enter and Space.

## When to use

- Use a segmented control for a small filter with two or three options, such as "Open", "Matched", and "All".
- Use tabs for switching between views or panels, and a select for a longer list of choices.
- Keep the option labels short, one or two words each.
- Do not use a segmented control for actions.
  Use buttons.
- Do not mark the selected option with a colored stripe or an accent fill.
  The selected fill is `var(--accent-selected)` with `var(--ink)` text.
- Do not use emoji or icons without a text label.
