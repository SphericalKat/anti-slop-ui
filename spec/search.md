# Search

Search is a flat search well with an icon and a native search input.
Use it for filters and pickers.
The root is a `<label>` with `data-component="search"`.

## Anatomy

```html
<label data-component="search">
  <span aria-hidden="true">⌕</span>
  <input type="search" placeholder="Search vendors" aria-label="Search vendors">
</label>
```

- The `<label>` element is the root.
  It carries `data-component="search"`.
- The first child is a decorative icon.
  The framework bindings render `<span aria-hidden="true">⌕</span>`.
  In plain HTML you can use that span or an inline SVG magnifier with `aria-hidden="true"`, as in `DESIGN.md`.
- The `<input type="search">` child is the field.
  It carries the native input attributes such as `placeholder`, `value`, `name`, `id`, and `aria-label`.
- The `.search` class is an alias for the root.
  `.search input` matches the field.

## Variants

- Search has one visual style.
  It has no variant attribute.
- Use the `.search` class inside the app picker panel `.pop` when you build a filter panel.

## Sizes

- The well is 32px high with `padding: 0 10px`, `gap: 8px`, and `border-radius: var(--radius-md)` (6px).
- The input fills the remaining width with `width: 100%`, `min-width: 0`, `padding: 0`, `border: 0`, `outline: 0`, `background: transparent`, `box-shadow: none`, and `color: var(--ink)`.
- The root uses `display: flex` and `align-items: center`, and `color: var(--ink-faint)` for the icon.
- Search has no size attribute.
  The app picker panel `.pop` sets a 30px height for its own search well.

## States

- Rest: `background: var(--well)`, `color: var(--ink-faint)` for the icon and placeholder, and `var(--ink)` for typed text.
- Placeholder: `var(--ink-faint)`.
- Focus-within: `[data-component="search"]:focus-within` draws `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
  The inner input removes its own outline, so the well shows the focus ring.
- Hover, pressed, disabled, invalid, checked, and open have no kit rules on the search well.
  Style a disabled input through its native `disabled` attribute if you need to.
- The kit adds no transition or shadow to the search well.

## Keyboard

- The field is a native search input.
  It uses the browser's text editing keys, selection keys, and clipboard shortcuts.
- Tab moves focus to the input and the ring appears on the well through `:focus-within`.
- Enter submits the enclosing form when the form has a submit button.
  Escape clears a native search input in browsers that support it.
- The kit adds no custom key handling.
  Wire your own `onInput` or `onChange` handler to filter results.

## Screen reader

- The input exposes the native searchbox role and its value.
- Give the input an accessible name with `aria-label`, `aria-labelledby`, or a separate `<label for="...">`.
  The wrapping label alone is not enough when its only other content is the decorative glyph.
- The icon is decorative and carries `aria-hidden="true"`.
- Do not rely on the placeholder as the name.
  It disappears when you type.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| native input attributes | | | `placeholder`, `value`, `defaultValue`, `name`, `id`, `aria-label`, `disabled`, `onChange` or `onInput`, and others go on the `<input>`. |
| `class`/`className` | `string` | | Layout only, placed on the root label. |

- The bindings render `<label data-component="search"><span aria-hidden="true">⌕</span><input type="search" ...></label>`.
- Input attributes go on the `<input>`.
  Layout classes go on the `<label>`.
- The bindings render native elements and add no headless library.

## When to use

- Use a search well for filters, pickers, and vendor or invoice lookup.
- Put the search well above the list or menu items it filters.
- Use a plain input for a form value such as a vendor name that you submit later.
- Do not add a raised shadow to a search well.
  It stays a flat `var(--well)` surface.
- Do not add a gradient, a glow, or a colored icon.
  The icon and placeholder use `var(--ink-faint)`.
- Do not use a placeholder as the only accessible name.
