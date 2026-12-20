# Group

A group is a tinted container that holds rows.
Use it for settings rows and list rows, with a hairline divider between adjacent rows.
The root is a `<div>` with `data-component="group"`.

## Anatomy

```html
<div data-component="group">
  <div data-component="row">
    <div class="what">
      <b>Operating account</b>
      <span>Ending 4471</span>
    </div>
    <span class="num">$4,218.50</span>
  </div>
  <div data-component="row">
    <div class="what">
      <b>Amex corporate</b>
      <span>Ending 1009</span>
    </div>
    <span class="num">$2,940.00</span>
  </div>
</div>
```

- The `<div>` with `data-component="group"` is the root.
  It carries `data-size="compact"` for the compact size.
- Children are rows, each a `<div data-component="row">`.
  See `row.md`.
- The `.group` class is an alias for the root.
  The `.compact` class on the group also selects compact rows.

## Variants

- Default group: rows keep their 64px minimum height and 12px block padding.
- Compact group: set `data-size="compact"` on the root, or add the `.compact` class to the group.
  Rows drop to a 44px minimum height and 8px block padding.

## Sizes

- The root uses `padding: 0 var(--space-4)` (16px inline), `border-radius: var(--radius-lg)` (8px), `background: var(--surface-subtle)`, and `box-shadow: var(--elevation-edge)`.
- Default rows are at least 64px high.
  Compact rows are at least 44px high.
- The group has no height of its own.
  It grows with its rows.
- The group has one width: it fills its container.
  Set a width on a wrapper if you need one.

## States

- Rest: `var(--surface-subtle)` fill, `var(--radius-lg)` corners, and `var(--elevation-edge)` shadow.
- Hover, pressed, focus-visible, disabled, invalid, checked, and open do not apply to the group.
  Controls inside the rows keep their own states.
- The kit adds no transition or animation to the group.

## Keyboard

- The group is not focusable and has no keyboard behavior.
- Tab moves through the focusable controls in its rows in source order.
- Each control keeps its own keys.

## Screen reader

- The group is a plain generic container.
  It adds no role and no name.
- If a group needs a visible name, place a heading or label before it in the page flow.
  Do not rely on the visual grouping alone.
- Rows and their controls keep their own semantics.
  See `row.md`.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `size` | `"default" \| "compact"` | `"default"` | Sets `data-size="compact"` when compact and omits `data-size` for default. |
| `class`/`className` | `string` | | Layout only. |
| `children` | React node, Vue slot, Svelte snippet | | The rows. |

- The bindings render `<div data-component="group" data-size={size === "compact" ? "compact" : undefined}>`.
- The bindings render a native div and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a group for settings rows or list rows in a section.
- Put rows in one group per section.
  Use a compact group for dense lists.
- Use a table for columns of values and a nav list for page links.
- Do not place a separate card around each row.
  The group owns the fill, corners, edge, and row dividers.
- Do not put arbitrary content in a group.
  Its padding and dividers assume rows.
- Do not apply other elevation tokens to a group.
  Its shadow is `var(--elevation-edge)`.
