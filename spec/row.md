# Row

A row is one line in a group.
It holds a title and description on the left and a control on the right.
The root is a `<div>` with `data-component="row"`.

## Anatomy

```html
<div data-component="group">
  <div data-component="row">
    <div class="what">
      <b>Approve exact matches</b>
      <span>Skip review when amount, date, and vendor name all match.</span>
    </div>
    <label data-component="switch">
      <input type="checkbox" role="switch" data-slot="switch-input" aria-label="Approve exact matches">
      <span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>
    </label>
  </div>
</div>
```

- The `<div>` with `data-component="row"` is the root.
  It carries no ARIA attributes and no role.
- The left side is the title and description.
  The kit helper class `.what` uses `min-width: 0` and `flex: 1`.
  Inside `.what`, `b` and `strong` render as a block at weight 530, and `span` uses `var(--ink-muted)`.
- The right side is the control, such as a switch, a select, a button, or a value with `.num`.
- The `.row` class is an alias for the root.
  `.row + .row` adds the divider between adjacent rows.

## Variants

- Default row: 64px minimum height.
- Compact row: 44px minimum height and 8px block padding.
  Compact applies when a parent group has `data-size="compact"`, when a parent has the `.compact` class, or when the group itself has `.group.compact`.

## Sizes

| Row | Minimum height | Block padding |
| --- | --- | --- |
| Default | 64px | `var(--space-3)` (12px) |
| Compact | 44px | `var(--space-2)` (8px) |

- Every row uses `display: flex`, `align-items: center`, `gap: var(--space-4)` (16px), and `padding: var(--space-3) 0` by default.
- Adjacent rows use `border-top: 0.5px solid var(--rule)`.
  The rule stops at the group inline padding because the group pads its content.
- The row has no size attribute.
  The parent group's `data-size="compact"` selects the compact size.

## States

- Rest: the row has no fill of its own.
  It sits on the group's `var(--surface-subtle)`.
- Hover, pressed, focus-visible, disabled, invalid, checked, and open do not apply to the row itself.
  The controls inside the row keep their own states and focus rings.
- The kit adds no transition or animation to the row.

## Keyboard

- The row is not focusable and has no keyboard behavior.
- Tab moves through the focusable controls inside the row in source order.
- Each control keeps its native keyboard behavior, such as Space for a switch or Enter for a button.
- Do not make the whole row clickable unless the row holds a single link or button that covers the action.

## Screen reader

- The row is a plain generic container.
  It adds no role and no name.
- The title and description are read as ordinary text in source order.
  The control follows and takes its own name from its label or `aria-label`.
- When the control is a switch or a checkbox with no visible text inside it, give it an `aria-label` that repeats the row title.
- Do not rely on position alone to connect the description to the control.
  Keep the title and description next to the control they explain.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `class`/`className` | `string` | | Layout only. |
| `children` | React node, Vue slot, Svelte snippet | | The row content. |

- The bindings render `<div data-component="row">`.
- The bindings render a native div and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a row inside a group for settings and list rows.
- Put the title and one-line description on the left in `.what` and the control on the right.
- Use a compact group for dense lists where 44px rows are enough.
- Do not place a separate card around each row.
  The group holds the fill, edge, and dividers.
- Do not use a row for table data.
  Use the table pattern for columns of values.
- Do not use a big-number stat row or a colored letter avatar inside a row.
