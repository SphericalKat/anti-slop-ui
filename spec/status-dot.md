# Status dot

A status dot is a 6px dot that sits beside text and states a status.
Use it in a row, a toast, or a summary line where the adjacent words already name the status.
The root is a `<span>` with `data-component="status-dot"`.

## Anatomy

```html
<span data-component="status-dot" data-variant="success" aria-hidden="true"></span>
<span>Connected</span>
```

- The `<span>` element is the root.
  It carries `data-component="status-dot"`, `data-variant`, and `aria-hidden="true"`.
- The dot is empty.
  It has no children.
- Always place the dot beside text that states the status.
  The dot is hidden from assistive technology because the text carries the meaning.

## Variants

| `data-variant` | Fill |
| --- | --- |
| `neutral` (default) | `var(--ink-faint)` |
| `info` | `var(--state-info-fg)` |
| `success` | `var(--state-success-fg)` |
| `warning` | `var(--state-warning-fg)` |
| `danger` | `var(--state-danger-fg)` |

- A dot without `data-variant` uses the base rule and `var(--ink-faint)`.
- The `.dot` class is an alias for the base rule.

## Sizes

- The dot has one size: 6px by 6px, `display: inline-block`, and `border-radius: var(--radius-xl)` (10px) for a full circle.
- The base rule sets `flex: none` so the dot does not shrink inside a flex row.
- Inside a toast, `[data-component="toast"] [data-component="status-dot"]` adds `margin-top: 2px` to align the dot with the first line of text.

## States

- Rest: the variant fill applies.
- Hover, pressed, focus-visible, disabled, invalid, checked, and open do not apply.
  The dot is a static marker.
- The kit does not add a pulse, glow, or transition to the dot.
  Do not animate it.

## Keyboard

- The dot is not focusable and has no keyboard interaction.

## Screen reader

- Mark the dot `aria-hidden="true"`.
  It carries no text.
- The adjacent text states the status, so the dot never conveys meaning alone.
- Do not put a status dot inside a tag.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Sets `data-variant`. |

- The bindings render `<span data-component="status-dot" data-variant={variant} aria-hidden="true"></span>`.
- The bindings render a native span and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a status dot beside text that already names the status, such as "Connected", "Needs review", or "Statement saved".
- Use `neutral` for plain state, and `info`, `success`, `warning`, or `danger` when the adjacent text states that status.
- Do not use a dot alone.
  Always pair it with text.
- Do not put a dot inside a tag.
  Use the tag variant instead.
- Do not use a colored dot as decoration or as a replacement for a label.
