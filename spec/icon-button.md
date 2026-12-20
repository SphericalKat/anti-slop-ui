# Icon button

An icon button is a compact square button that holds one icon.
Use it for row actions, toolbar controls, and other places where a text label would crowd the layout.
The control is a native `<button>` with `data-component="icon-button"`.

## Anatomy

```html
<button type="button" data-component="icon-button" data-variant="ghost" data-size="md" aria-label="More options">
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
    <path d="m4 8 4-4m-4 4 4 4M4 8h8"/>
  </svg>
</button>
```

- The `<button>` element is the root.
  It carries `data-component="icon-button"`, `data-variant`, and `data-size`.
- `aria-label` is required.
  It gives the icon button its accessible name.
- Children are the icon SVG.
  The base rule sizes every `svg` inside the button to 16px by 16px.
  Mark the icon `aria-hidden="true"` and draw it with `currentColor`.
- The sample parity icon uses the 16 by 16 viewBox, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.2"`, and the path `m4 8 4-4m-4 4 4 4M4 8h8`.
- `type="button"` is the default.
  Pass another `type` when you need it.

## Variants

| `data-variant` | Fill | Icon color | Shadow |
| --- | --- | --- | --- |
| `ghost` (default) | `transparent` | `var(--ink)` | none |
| `secondary` | `var(--control-fill)` | `var(--ink)` | `var(--elevation-control)` |
| `muted` | `transparent` | `var(--icon-muted)` | none |

- A button without `data-variant` uses the base rule: `background-color: transparent` and `color: var(--ink)`.
  That matches the `ghost` variant.
- `muted` uses `color: var(--icon-muted)`.
  It returns to `var(--icon-base)` while pressed.

## Sizes

| `data-size` | Width and height | Radius |
| --- | --- | --- |
| `sm` | 20px by 20px | `var(--radius-sm)` (4px) |
| `md` (default) | 24px by 24px | `var(--radius-md)` (6px) |
| `lg` | 28px by 28px | `var(--radius-md)` (6px) |

- Every size uses `display: inline-flex`, centered content, `padding: 0`, `border: 0`, and `user-select: none`.
- The icon stays 16px by 16px at every size.
- The `md` size is the base rule.
  It applies when `data-size` is absent or set to `md`.

## States

- Rest: the variant fill and icon color apply.
- Hover on any variant that is not disabled: `background-color: var(--overlay-hover)`.
- Hover on secondary: `background-color: var(--control-fill)` and `background-image: var(--layer-hover), var(--layer-neutral)`.
- Pressed on any variant that is not disabled: `background-color: var(--overlay-pressed)`.
- Pressed on secondary: `background-color: var(--control-fill)` and `background-image: var(--layer-pressed), var(--layer-neutral)`.
- Pressed on muted: `color: var(--icon-base)`.
- Focus-visible: the global ring, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: `opacity: 0.5` and `cursor: not-allowed`.
  Hover and pressed rules exclude `:disabled`.
- To show a state without a pointer, set `data-state="hover"`, `data-state="pressed"`, or `data-state="disabled"`.
  The stylesheet accepts those values wherever it accepts `:hover`, `:active`, or `:disabled`.

## Keyboard

- The control is a native button.
  Tab and Shift+Tab move focus to and from it.
- Enter activates it on keydown.
  Space activates it on keyup.
- A disabled button is skipped by Tab and does not activate.

## Screen reader

- The button exposes the button role and takes its name from `aria-label`.
- The icon SVG is decorative and carries `aria-hidden="true"`.
- A disabled native button exposes its disabled state.
  If you use `aria-disabled="true"` instead, keep the click handler from acting.
  `data-state="disabled"` is a visual marker only.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"ghost" \| "secondary" \| "muted"` | `"ghost"` | Sets `data-variant`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Sets `data-size`. |
| `label` | `string` | required | Becomes `aria-label`. |
| native button attributes | | | Passed through, including `disabled`, `type`, `onClick`, and `aria-*`. |
| `children` | React node, Vue slot, Svelte snippet | | The icon SVG. |

- The bindings render `<button type="button" data-component="icon-button" data-variant={variant} data-size={size} aria-label={label}>`.
- The bindings render a native button and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use an icon button for row actions, toolbar controls, and compact controls such as close or more options.
- Always give it an accessible name with `aria-label` that names the action and its object, such as "Open INV-20475".
- Do not use an icon button for the main action of a page.
  Use a primary button with a text label.
- Do not rely on an icon alone to explain a status.
  Pair the action with a tooltip or a visible label where the meaning is not obvious.
- Do not add hover lifts, decorative gradients, or shadows outside the elevation tokens.
