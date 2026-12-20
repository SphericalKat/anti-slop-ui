# Checkbox

A checkbox selects one or more options, or confirms a single choice.
In plain HTML the root is a `<label>` with `data-component="checkbox"` around a native checkbox.
In the framework bindings the headless library renders a `<button role="checkbox">` root with the same `data-component="checkbox"`.

## Anatomy

```html
<label data-component="checkbox">
  <input type="checkbox">
  <span data-slot="checkbox-control">
    <span data-slot="checkbox-indicator" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
        <path d="M3.53564 8.17857L6.39279 11.75L12.4642 4.25"/>
      </svg>
    </span>
  </span>
  <span>Match exact amounts</span>
</label>
```

- The root carries `data-component="checkbox"`.
  In plain HTML it is a `<label>`.
- The native input is a `<input type="checkbox">` child.
  The stylesheet hides it with the clip technique and keeps it focusable.
- `[data-slot="checkbox-control"]` is the 16px square control.
- `[data-slot="checkbox-indicator"]` sits inside the control.
  Mark it `aria-hidden="true"`.
- The indicator holds the check SVG: 16 by 16 with viewBox `0 0 16 16`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1"`, and the path `M3.53564 8.17857L6.39279 11.75L12.4642 4.25`.
  Mark the SVG `aria-hidden="true"`.
- In the framework bindings the root is `<button role="checkbox" data-component="checkbox">`.
  It contains `checkbox-control` with `checkbox-indicator` inside it, followed by `<span>{children}</span>` when you pass label text.

## Variants

- The checkbox has one visual style.
  It has no variant attribute.
- The native checkbox form and the framework button form share the same control and indicator styles.
  The stylesheet reads `:checked` from a native input and `data-checked` or `data-state="checked"` from a headless root.

## Sizes

- The control is 16px by 16px with `display: inline-flex`, `align-items: center`, `justify-content: center`, `padding: 0`, `border: 0`, `border-radius: var(--radius-sm)` (4px), `background: var(--surface)`, `box-shadow: var(--elevation-checkbox)`, and `flex: none`.
- The indicator fills the control with `width: 100%` and `height: 100%`.
  Its SVG is 16px by 16px.
- The root uses `display: inline-flex`, `align-items: center`, `gap: 8px`, `padding: 0`, `border: 0`, `background: transparent`, `letter-spacing: var(--tracking-control)`, and `cursor: pointer`.
- The checkbox has no size attribute.
  Do not scale the control.

## States

- Rest, unchecked: the control uses `background: var(--surface)` and `box-shadow: var(--elevation-checkbox)`.
  The indicator uses `opacity: 0` and `color: var(--checkbox-icon)`.
- Checked: the root matches `:has(input:checked)`, `[data-checked]`, or `[data-state="checked"]`.
- Checked control: `background-color: var(--accent)`, `background-image: var(--sheen)`, `box-shadow: var(--elevation-checkbox)`, and `color: var(--checkbox-icon)`.
- Checked indicator: `opacity: 1` and `color: var(--checkbox-icon)`.
- Hover, unchecked: `[data-component="checkbox"]:hover:not(:has(input:disabled)) [data-slot="checkbox-control"]` uses `box-shadow: var(--elevation-checkbox-hover)`.
  The hover rules also exclude `[data-disabled]`.
- Hover, checked: the checked hover rule uses `box-shadow: var(--elevation-checkbox-checked-hover)`.
  It also excludes disabled inputs and `[data-disabled]`.
- Focus-visible, native input: `input:focus-visible + [data-slot="checkbox-control"]` draws `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Focus-visible, framework button root: `[data-component="checkbox"]:focus-visible` sets `outline: none`, and `[data-component="checkbox"]:focus-visible [data-slot="checkbox-control"]` draws `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: `[data-component="checkbox"][data-disabled]` and `[data-component="checkbox"]:has(input:disabled)` set `cursor: not-allowed` and `opacity: 0.5`.
- The checkbox has no invalid, open, or pressed state.
  The kit adds no transition to the checkbox.

## Keyboard

- Plain HTML: the native checkbox takes focus through Tab.
  Space toggles it.
  Clicking the wrapping label also toggles it.
- Framework bindings: the headless library renders a `<button role="checkbox">`.
  Tab moves focus to it.
  Space toggles it, and Enter also activates a button element.
- A disabled checkbox is skipped by Tab and does not toggle.

## Screen reader

- Plain HTML: the checkbox exposes the checkbox role and its checked state through the native input.
  The accessible name comes from the wrapping label text or `aria-label`.
- Framework bindings: the library sets `role="checkbox"` and `aria-checked="true"` or `"false"` on the root button.
  The accessible name comes from `aria-label` or an external label.
- `data-checked` is a styling hook for the kit.
  The library's `aria-checked` carries the state to assistive technology.
  The stylesheet also accepts the library's `data-state="checked"`.
- The check indicator is decorative and hidden from assistive technology.
  The checked state is what assistive technology announces.
- A disabled checkbox exposes its disabled state through `disabled` and the library's `data-disabled`.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Controlled checked state. |
| `defaultChecked` | `boolean` | `false` | Initial checked state when uncontrolled. |
| `onCheckedChange` | `(checked: boolean) => void` | | Called when the checkbox toggles. |
| `disabled` | `boolean` | `false` | Sets `disabled` and `data-disabled`. |
| `name`, `value`, `required` | | | Form field attributes for the hidden input the library renders. |
| `id`, `aria-label` | `string` | | Placed on the root button. |
| `children` | React node, Vue slot, Svelte snippet | | Optional label text, rendered in a `<span>` after the control. |
| `class`/`className` | `string` | | Layout only. |

- The bindings render a library root `<button role="checkbox">` with `data-component="checkbox"` and `data-checked={checked ? "" : undefined}`.
- Inside the root the bindings render `<span data-slot="checkbox-control"><span data-slot="checkbox-indicator">` with the 16px check SVG, followed by `<span>{children}</span>` when children are given.
- The bindings set `data-checked` explicitly when the checkbox is checked and keep the library's `data-state`, `aria-checked`, and `data-disabled`.
- The React bindings use Radix UI Checkbox, the Vue bindings use Reka UI Checkbox, and the Svelte bindings use Bits UI Checkbox.
- When uncontrolled, the bindings keep local state so the kit attributes render deterministically on the server.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a checkbox for a choice that is confirmed later, such as accepting terms or selecting items in a list.
- Put the checkbox on the right of a row when it selects the row, and beside its label when it confirms a setting in a form.
- Use a switch for a setting that takes effect at once.
- Do not use a checkbox as a button or as a status marker.
- Do not put a status dot or a tag inside a checkbox label.
  The label text states the choice.
- Do not add hover lifts or custom check icons.
  Use the kit check SVG.
