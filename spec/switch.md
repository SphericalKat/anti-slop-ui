# Switch

A switch toggles one setting on or off and takes effect at once.
In plain HTML the root is a `<label>` with `data-component="switch"` around a native checkbox with `role="switch"`.
In the framework bindings the headless library renders a `<button role="switch">` root with the same `data-component="switch"`.

## Anatomy

```html
<label data-component="switch">
  <input type="checkbox" role="switch" data-slot="switch-input">
  <span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>
  <span>Approve exact matches</span>
</label>
```

- The root carries `data-component="switch"`.
  In plain HTML it is a `<label>`.
- The root uses `display: inline-flex`, `align-items: center`, `gap: 8px`, `padding: 0`, `border: 0`, `background: transparent`, and `cursor: pointer`.
- The native input is the checkbox with `role="switch"`.
  Give it `data-slot="switch-input"` or place it as a direct `input[type="checkbox"]` child.
  The stylesheet hides it with the clip technique and keeps it focusable.
- `[data-slot="switch-control"]` is the 24px by 16px track.
- `[data-slot="switch-thumb"]` is the 12px square thumb inside the track.
- The label text follows the control inside the root.
  A framework `Switch` has no text inside its root, so pass `aria-label` or wrap it beside a visible label.
- In the framework bindings the root is `<button role="switch" data-component="switch">` and contains only `switch-control` with `switch-thumb` inside it.

## Variants

- The switch has one visual style.
  It has no variant attribute.
- The native checkbox form and the framework button form share the same track and thumb styles.
  The stylesheet reads `:checked` from a native input and `data-checked` or `data-state="checked"` from a headless root.

## Sizes

- The track is 24px wide and 16px high, with `padding: 2px`, `border-radius: var(--radius-sm)` (4px), and `flex: none`.
- The thumb is 12px by 12px with `box-sizing: border-box`, `border: 0.5px solid var(--accent-contrast)`, and `border-radius: var(--radius-xs)` (2px).
- On hover the thumb widens to 13px with a 3px radius.
  When checked it travels 8px to the right, or 7px while hovered.
- The switch has no size attribute.
  Do not scale the track or thumb.

## States

- Rest, off: the track uses `background-color: var(--switch-track)`, `background-image: var(--sheen-switch-off)`, and `box-shadow: var(--elevation-switch-off)`.
  The thumb uses `background-color: var(--switch-thumb)`, `background-image: var(--sheen-thumb)`, and `box-shadow: var(--elevation-elements)`.
- Hover, off: the track uses `background-image: var(--layer-hover), var(--sheen-switch-off)`.
  The thumb uses `width: 13px` and `border-radius: 3px`.
- Checked: the root matches `:has(input:checked)`, `[data-checked]`, or `[data-state="checked"]`.
  It sets `--switch-track: var(--accent)`.
- Checked track: `background-color: var(--accent)`, `background-image: var(--sheen-switch-on)`, and `box-shadow: var(--elevation-switch-on)`.
- Checked thumb: `transform: translateX(8px)` and `background-color: var(--switch-thumb-on)`.
- Checked hover: the track uses `background-image: var(--layer-primary-hover), var(--sheen-switch-on)`.
  The thumb uses `transform: translateX(7px)` and keeps the 13px hover width and 3px radius.
- Focus-visible, native input: `input:focus-visible + [data-slot="switch-control"]` draws `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Focus-visible, framework button root: `[data-component="switch"]:focus-visible` sets `outline: none`, and `[data-component="switch"]:focus-visible [data-slot="switch-control"]` draws `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: `[data-component="switch"][data-disabled]` and `[data-component="switch"]:has(input:disabled)` set `cursor: not-allowed` and `opacity: 0.5`.
- Motion: the track transitions `background-color` and `transform` with `var(--duration-fast) var(--ease-out)`.
  The thumb transitions `transform`, `width`, and `border-radius` with `var(--duration-fast) var(--ease-out)`.
- The switch has no invalid, open, or pressed state.
  Do not add keyframes or other transforms.

## Keyboard

- Plain HTML: the native checkbox with `role="switch"` takes focus through Tab.
  Space toggles it.
  Clicking the wrapping label also toggles it.
- Framework bindings: the headless library renders a `<button role="switch">`.
  Tab moves focus to it.
  Space toggles it, and Enter also activates a button element.
- A disabled switch is skipped by Tab and does not toggle.

## Screen reader

- The control exposes the switch role.
  Plain HTML gets it from `role="switch"` on the checkbox.
  The framework libraries set `role="switch"` and `aria-checked="true"` or `"false"` on the button root.
- The accessible name comes from the wrapping label text, an associated `<label>`, or `aria-label`.
- `data-checked` is a styling hook for the kit.
  The library's `aria-checked` carries the on or off state to assistive technology.
  The stylesheet also accepts the library's `data-state="checked"`.
- A disabled switch exposes its disabled state through `disabled` and the library's `data-disabled`.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Controlled checked state. |
| `defaultChecked` | `boolean` | `false` | Initial checked state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | | Called when the switch toggles. |
| `disabled` | `boolean` | `false` | Sets `disabled` and `data-disabled`. |
| `name`, `value`, `required` | | | Form field attributes for the hidden input the library renders. |
| `id`, `aria-label` | `string` | | Placed on the root button. |
| `class`/`className` | `string` | | Layout only. |
| `children` | | | Not rendered inside the root; put the label beside the switch. |

- The bindings render a library root `<button role="switch">` with `data-component="switch"` and `data-checked={checked ? "" : undefined}`.
- Inside the root the bindings render `<span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>` and no text label.
- The bindings set `data-checked` explicitly when the switch is checked and keep the library's `data-state`, `aria-checked`, and `data-disabled`.
- The React bindings use Radix UI Switch, the Vue bindings use Reka UI Switch, and the Svelte bindings use Bits UI Switch.
- When uncontrolled, the bindings keep local state so the kit attributes render deterministically on the server.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a switch for a setting that takes effect at once, such as "Approve exact matches" or "Learn vendor names".
- Put the switch on the right of a row, with the title and description on the left.
- Use a checkbox for a choice that is confirmed later, such as accepting terms or selecting items in a list.
- Plain HTML: use the native checkbox inside a label.
  Do not build the switch from a plain button.
- Do not use a switch for a destructive action or for a choice that needs a submit step.
- Do not add keyframes, glow, or transforms beyond the thumb travel.
