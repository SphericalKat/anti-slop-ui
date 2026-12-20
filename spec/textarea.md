# Textarea

Textarea is the multi-line text control.
It styles a native `<textarea>` directly through `data-component="textarea"`.
Use it for notes, reasons, and other free-form text.

## Anatomy

```html
<textarea data-component="textarea" rows="4" aria-label="Review note"></textarea>
```

- The `<textarea>` element is the root.
  It carries `data-component="textarea"` and `data-size`.
- Add `aria-invalid="true"` when the value fails validation.
  Pair it with an error message, usually through a field.
- Set `rows` to choose the starting height.
  The content grows the textarea as you type.
- The root is the native textarea.
  There is no wrapper element and no icon slot.

## Variants

- The textarea shares the input style.
  It has no separate variants.
  Use the `invalid` state or the `disabled` state for other appearances.
- An invalid ancestor field, `[data-component="field"][data-state="invalid"]`, also styles the textarea through the shared field rule.

## Sizes

| `data-size` | Height rule |
| --- | --- |
| `sm` | `height: var(--control-sm)` (24px) |
| `md` (default) | `height: auto` |
| `lg` | `height: var(--control-lg)` (32px) |

- The base rule sets `height: auto`, `min-height: calc(var(--control-md) * 2)` (56px), `padding-block: 6px`, and `resize: vertical`.
- The `sm` and `lg` height rules still sit under the 56px `min-height`, so the rendered textarea stays at least 56px tall.
- The textarea shares the rest of the input geometry: `display: block`, `width: 100%`, `min-width: 0`, `padding: 0 8px`, `border: 0`, `border-radius: var(--radius-md)` (6px), `outline: 1px solid transparent`, `outline-offset: -1px`, `background: var(--surface)`, `color: var(--ink)`, `box-shadow: var(--elevation-input)`, `font-size: var(--text-base)` (13px), `line-height: 16px`, `font-weight: var(--weight-body)`, and `letter-spacing: var(--tracking-control)`.
- The base rule sets `transition: background var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)`.

## States

- Rest: `var(--surface)` fill and `var(--elevation-input)` shadow.
- Placeholder: `var(--ink-faint)`.
- Hover: a textarea that is not disabled and not `aria-invalid="true"` uses `box-shadow: var(--elevation-input-hover)`.
- Focus: `outline-color: var(--focus)` with the base `1px` outline and `-1px` offset, and `box-shadow: none`.
- Invalid: a textarea with `aria-invalid="true"`, or a textarea inside `[data-component="field"][data-state="invalid"]`, uses `outline-color: var(--state-danger-fg)` and `box-shadow: none`.
  The invalid rule comes after the hover rule, so an invalid textarea takes no hover shadow.
- Invalid and focused: `outline-color: var(--state-danger-fg)`.
- Disabled: `opacity: 0.5` and `cursor: not-allowed`.
  The hover rule excludes `:disabled`.
- The resize handle is native and vertical only.
  Do not make a textarea resize in both directions.

## Keyboard

- The control is a native textarea.
  It uses the browser's text editing keys, selection keys, and clipboard shortcuts.
- Enter inserts a line break.
  Tab moves focus to the next control; the kit does not insert a tab character.
- Tab and Shift+Tab move focus to and from the textarea.
  A disabled textarea is skipped by Tab.
- The textarea adds no custom key handling.

## Screen reader

- The textarea exposes the native multiline textbox role and its value.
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
| native textarea attributes | | | Passed through, including `rows`, `value`, `defaultValue`, `placeholder`, `disabled`, `name`, `id`, and `onChange`. |

- The bindings render `<textarea data-component="textarea" data-size={size} aria-invalid={invalid ? "true" : undefined}>`.
- The bindings render a native textarea and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a textarea for multi-line text such as a review note or a reason for an adjustment.
- Put it in a field with a label, and with a hint or error when the text needs explanation.
- Use an input for single-line values and a search well for filtering.
- Do not add your own border, radius, or shadow to a textarea.
  The component owns its elevation and focus ring.
- Do not remove the focus ring.
  Do not use a placeholder as the only label.
- Do not turn a textarea into a chat bubble or a rich text editor.
  Use a plain native textarea.
