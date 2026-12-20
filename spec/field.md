# Field

A field groups one label, one control, an optional hint, and an optional error.
Use it to give a control a name and to connect its help and error text.
The root is a `<div>` with `data-component="field"`.

## Anatomy

```html
<div data-component="field" data-state="invalid">
  <label data-slot="label" for="tolerance">Amount tolerance</label>
  <input data-component="input" id="tolerance" value="-5" aria-invalid="true" aria-describedby="tolerance-hint tolerance-error">
  <p data-slot="hint" id="tolerance-hint">Largest difference allowed between a bank line and an invoice amount.</p>
  <p data-slot="error" id="tolerance-error">Enter zero or a positive amount.</p>
</div>
```

- The `<div>` with `data-component="field"` is the root.
  It carries `data-state="invalid"` when the field is invalid.
- `[data-slot="label"]` is the label.
  Render a native `<label>` and connect it to the control with `for` and `id`.
- The control sits between the label and the help text.
  It can be an input, a textarea, or a select.
- `[data-slot="hint"]` is a `<p>` with help text.
- `[data-slot="error"]` is a `<p>` with the error message.
  Show it only when the field is invalid.
- Connect the hint and error to the control with `aria-describedby`, using their ids.

## Variants

- The field has one layout.
  The invalid state adds `data-state="invalid"` on the root.
- The label, hint, and error styles match only inside `[data-component="field"]`.

## Sizes

- The field has no size attribute.
  Its label uses `font-size: var(--text-base)` (13px), `line-height: 16px`, `font-weight: var(--weight-label)`, `color: var(--ink)`, and `min-height: 16px`.
- Hints and errors use `margin: 0`, `font-size: var(--text-sm)` (12px), and `line-height: var(--leading-sm)` (18px).
- The control keeps its own size, such as the input `data-size` or the select appearance.

## States

- Rest: the field stacks its children in a column with `display: flex`, `flex-direction: column`, `gap: var(--space-2)` (8px), and `min-width: 0`.
- Label: `var(--ink)` at weight 530.
- Hint: `var(--ink-muted)` at 12/18.
- Error: `var(--state-danger-fg)` at 12/18.
- Invalid: `[data-component="field"][data-state="invalid"]` styles a descendant input or select with `outline-color: var(--state-danger-fg)` and `box-shadow: none`.
  Set `aria-invalid="true"` on the control as well.
- The invalid rule matches `[data-component="input"]` and `[data-component="select"]`.
  It matches the native select and the enhanced select trigger.
- Hover, pressed, focus-visible, disabled, checked, and open belong to the control, not to the field.
  The field adds no transitions or animation.

## Keyboard

- The field adds no keyboard behavior.
- Selecting the label focuses its control through the native `for` and `id` pair.
- The control keeps its own keyboard behavior, such as text editing for an input or listbox keys for a select.

## Screen reader

- The label names the control.
  The hint and error are read as the control's description when you connect them with `aria-describedby`.
- `data-state="invalid"` on the field is a styling hook.
  The control's `aria-invalid="true"` is what announces the invalid state.
- Use one hint or one error line per field so the description stays short.
- Do not put a status dot in a label.
  Write the state in the error or hint text.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Field` | `state?: "invalid"`, `children` | `<div data-component="field" data-state={state}>` |
| `FieldLabel` | native label attributes, `children` | `<label data-slot="label">` |
| `FieldHint` | children | `<p data-slot="hint">` |
| `FieldError` | children | `<p data-slot="error">` |

- The bindings render native elements and add no headless library.
- `Field` sets `data-state` only when you pass `state="invalid"`.
- `FieldLabel`, `FieldHint`, and `FieldError` pass native attributes through, such as `for`, `id`, and `htmlFor`.
- The bindings do not generate ids or wire `aria-describedby` for you.
  Pass `id`, `for`, `htmlFor`, and `aria-describedby` explicitly.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a field for every form control that needs a label, a hint, or an error.
- Write a short label that names the value.
  Put the explanation in the hint.
- Show the error beside the control it belongs to and state how to fix the value.
- Use one hint or one error line per field.
  Do not stack several help paragraphs.
- Do not use a field to group unrelated controls.
  Use a group with rows for settings.
- Do not use placeholder text as the label.
  Do not use colored borders outside the invalid state.
