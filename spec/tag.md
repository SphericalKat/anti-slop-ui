# Tag

A tag is a short label for a status, category, or attribute.
Use it for one or two words beside a row, in a table cell, or above a title.
The root is a `<span>` with `data-component="tag"`.

## Anatomy

```html
<span data-component="tag">Auto-pay</span>
<span data-component="tag" data-variant="warning">Name varies</span>
<span data-component="tag" data-variant="danger">Unmatched</span>
```

- The `<span>` element is the root.
  It carries `data-component="tag"` and `data-variant`.
- Children are the label text.
  Keep it to one short label.
- The tag is not interactive.
  It has no focus state and no keyboard behavior.

## Variants

| `data-variant` | Fill | Text |
| --- | --- | --- |
| `neutral` (default) | `var(--tag)` | `var(--ink-muted)` |
| `info` | `var(--state-info-bg)` | `var(--state-info-fg)` |
| `success` | `var(--state-success-bg)` | `var(--state-success-fg)` |
| `warning` | `var(--state-warning-bg)` | `var(--state-warning-fg)` |
| `danger` | `var(--state-danger-bg)` | `var(--state-danger-fg)` |

- A tag without `data-variant` uses the neutral base rule.
- The `.tag` class is an alias for the neutral base.
  The variant rules also match `.tag` elements that carry the same `data-variant` value.

## Sizes

- The tag has one size: `min-height: 18px`, `padding: 0 5px`, `border-radius: var(--radius-sm)` (4px), `font-size: var(--text-sm)` (12px), and `line-height: var(--leading-sm)` (18px).
- The base rule uses `display: inline-flex` and `align-items: center`.
- The kit defines no other tag sizes.
  Do not add custom font sizes or heights.

## States

- Rest: the variant fill and text color apply.
- Hover, pressed, focus-visible, disabled, invalid, checked, and open do not apply.
  The tag is a static label.
- Status colors stay on the status variants.
  The neutral tag is the default for categories and plain labels.

## Keyboard

- The tag is not focusable and has no keyboard interaction.
- Do not put a link or a button inside a tag.
  Use the link or button beside the tag instead.

## Screen reader

- The tag exposes its text as plain content.
  It has no role and no ARIA attributes of its own.
- The text carries the status.
  Always pair a status color with a label.
- Do not signal pass, warning, failure, or info with color alone.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Sets `data-variant`. |
| `children` | React node, Vue slot, Svelte snippet | | The label text. |

- The bindings render `<span data-component="tag" data-variant={variant}>`.
- The `neutral` variant uses the base style.
  The bindings still set `data-variant="neutral"`.
- The bindings render a native span and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a tag for a short status or category such as "Auto-pay", "Name varies", or "Unmatched".
- Use the neutral tag for plain labels and categories.
  Use a status variant only when the word states that status.
- Keep each tag to one short label.
  Move longer explanations into the row description or a field hint.
- Do not put a dot inside a tag.
  The text states the status.
- Do not use tags as buttons or as navigation.
- Do not use colored letter avatars or decorative colored tiles.
  Use the neutral `var(--tag)` fill with `var(--ink-muted)` for letter tiles.
