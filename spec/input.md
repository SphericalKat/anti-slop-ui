# Input

Input is the single-line text control.
It styles a native `<input>` directly through `data-component="input"`, so it works with or without a wrapper.
Use it for names, amounts, dates, and other short values.

## Anatomy

```html
<input data-component="input" type="text" placeholder="Northwind Freight" aria-label="Vendor name">
```

- The `<input>` element is the root.
  It carries `data-component="input"` and `data-size`.
- Add `aria-invalid="true"` when the value fails validation.
  Pair it with an error message, usually through a field.
- Use `placeholder` only for a short example.
  Placeholders use `var(--ink-faint)` and do not replace a label.
- The root is the native input.
  There is no wrapper element and no icon slot.

## Variants

- The input has one visual style.
  Use the `invalid` state or the `disabled` state for other appearances.
- The field invalid rule matches an input inside `[data-component="field"][data-state="invalid"]`, so you can mark the field instead of the input.

## Sizes

| `data-size` | Height |
| --- | --- |
| `sm` | `var(--control-sm)` (24px) |
| `md` (default) | `var(--control-md)` (28px) |
| `lg` | `var(--control-lg)` (32px) |

- Every size uses `display: block`, `width: 100%`, `min-width: 0`, `padding: 0 8px`, `border: 0`, `border-radius: var(--radius-md)` (6px), `outline: 1px solid transparent`, `outline-offset: -1px`, `background: var(--surface)`, `color: var(--ink)`, `box-shadow: var(--elevation-input)`, `font-size: var(--text-base)` (13px), `line-height: 16px`, `font-weight: var(--weight-body)`, and `letter-spacing: var(--tracking-control)`.
- The base rule sets `transition: background var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)`.
- The `md` size is the base rule.
  It applies when `data-size` is absent or set to `md`.

## States

- Rest: `var(--surface)` fill and `var(--elevation-input)` shadow.
- Placeholder: `var(--ink-faint)`.
- Hover: an input that is not disabled and not `aria-invalid="true"` uses `box-shadow: var(--elevation-input-hover)`, which layers `var(--overlay-hover)` over `var(--elevation-input)`.
- Focus: `outline-color: var(--focus)` with the base `1px` outline and `-1px` offset, and `box-shadow: none`.
- Invalid: an input with `aria-invalid="true"`, or an input inside `[data-component="field"][data-state="invalid"]`, uses `outline-color: var(--state-danger-fg)` and `box-shadow: none`.
  The invalid rule comes after the hover rule, so an invalid input takes no hover shadow.
- Invalid and focused: `outline-color: var(--state-danger-fg)`.
- Disabled: `opacity: 0.5` and `cursor: not-allowed`.
  The hover rule excludes `:disabled`.

## Keyboard

- The control is a native input.
  It uses the browser's text editing keys, selection keys, and clipboard shortcuts.
- Tab and Shift+Tab move focus to and from the input.
  Enter submits the enclosing form when the input is the form's default button target.
- A disabled input is skipped by Tab.
- The input adds no custom key handling.

## Screen reader

- The input exposes the native textbox role and its value.
- Give it an accessible name with a `<label for="...">`, `aria-label`, or `aria-labelledby`.
  A placeholder is not a name.
- `aria-invalid="true"` announces the invalid state.
  Connect the error text with `aria-describedby`.
- `disabled` exposes the disabled state to assistive technology.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Sets `data-size`. |
| `invalid` | `boolean` | `false` | Sets `aria-invalid="true"` when true and omits the attribute when false. |
| native input attributes | | | Passed through, including `type`, `value`, `defaultValue`, `placeholder`, `disabled`, `name`, `id`, and `onChange`. |

- The bindings render `<input data-component="input" data-size={size} aria-invalid={invalid ? "true" : undefined}>`.
- The bindings render a native input and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use an input for a single-line value such as a vendor name, an invoice number, or an amount.
- Put it in a field with a label, and with a hint or error when the value needs explanation.
- Use a textarea for multi-line text, a search well for filtering, and a select for a closed list of choices.
- Do not add your own border, radius, or shadow to an input.
  The component owns its elevation and focus ring.
- Do not remove the focus ring.
  Do not use a placeholder as the only label.
- Use tabular figures for amounts and IDs by adding the `.num` class.
