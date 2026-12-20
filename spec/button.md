# Button

Button is the action primitive for the kit.
Use it for every action that changes state or submits a choice.
In plain HTML the root is a native `<button>` styled through `data-component="button"`.

## Anatomy

```html
<button type="button" data-component="button" data-variant="primary" data-size="md">
  Approve 212
</button>
```

- The `<button>` element is the root.
  It carries `data-component="button"`, `data-variant`, and `data-size`.
- Children are the label text.
- Add one decorative inline SVG icon before the text when the label needs an icon.
  The base rule sizes every `svg` inside the button to 13px by 13px.
  Mark the icon `aria-hidden="true"`.
- `type="button"` is the default.
  Pass another `type`, such as `submit`, when the button submits a form.
- The secondary style also applies when you omit `data-variant`.

## Variants

| `data-variant` | Fill | Label | Shadow |
| --- | --- | --- | --- |
| `primary` | `var(--accent)` with `var(--sheen)` | `var(--accent-contrast)` with `var(--text-shadow-primary)` | `var(--elevation-primary)` |
| `secondary` | `var(--control-fill)` | `var(--ink)` | `var(--elevation-control)` |
| `ghost` | `transparent` | `var(--ink)` | `none` |
| `danger` | `var(--control-fill)` | `var(--state-danger-fg)` | `var(--elevation-control)` |

- The primary button uses `background-image: var(--sheen)` over `var(--accent)` and sets `text-shadow: var(--text-shadow-primary)`.
- The secondary button is the default style.
  A button without `data-variant` gets `var(--control-fill)` and `var(--elevation-control)`.
- The ghost button sets `background-color: transparent` and `box-shadow: none`.
- The danger button keeps the neutral fill and uses `var(--state-danger-fg)` for its label.

## Sizes

| `data-size` | Height | Inline padding | Radius |
| --- | --- | --- | --- |
| `sm` | `var(--control-sm)` (24px) | 9px | `var(--radius-sm)` (4px) |
| `md` (default) | `var(--control-md)` (28px) | 11px | `var(--radius-md)` (6px) |
| `lg` | `var(--control-lg)` (32px) | 15px | `var(--radius-md)` (6px) |

- Every size uses `display: inline-flex`, centered content, a 6px gap, no border, `font-size: var(--text-base)`, `line-height: var(--leading-base)`, `font-weight: var(--weight-label)`, `font-variant-numeric: tabular-nums`, `letter-spacing: var(--tracking-control)`, `text-shadow: none`, and `user-select: none`.
- The `md` size is the base rule.
  It applies when `data-size` is absent or set to `md`.

## States

- Rest: the variant fill and shadow apply.
- Hover: on secondary, danger, and default buttons that are not disabled, `background-image: var(--layer-hover), var(--layer-neutral)` and `box-shadow: var(--elevation-control)`.
- Hover on primary: `background-image: var(--layer-primary-hover), var(--sheen)`.
- Hover on ghost: `background-color: var(--overlay-hover)`.
- Pressed: on secondary, danger, and default buttons that are not disabled, `background-image: var(--layer-pressed), var(--layer-neutral)`.
- Pressed on primary: `background-image: var(--layer-primary-pressed), var(--sheen)`.
- Pressed on ghost: `background-color: var(--overlay-hover)`.
- Focus-visible: the global ring, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: `opacity: 0.5` and `cursor: not-allowed`.
  A disabled primary button uses `opacity: 0.4`.
- Disabled buttons do not take hover or pressed styles.
  The stylesheet excludes `:disabled` and `[aria-disabled="true"]` from those rules.
- To show a state without a pointer, set `data-state="hover"`, `data-state="pressed"`, or `data-state="disabled"` on the button.
  The stylesheet accepts those values wherever it accepts `:hover`, `:active`, or `:disabled`.

## Keyboard

- The control is a native button.
  Tab and Shift+Tab move focus to and from it.
- Enter activates the button on keydown.
  Space activates it on keyup.
- A disabled button is skipped by Tab and does not activate.
- An `<a data-component="button" href="...">` keeps link behavior: Enter follows the link and Space scrolls the page.
  Use an anchor only for navigation.

## Screen reader

- A native button exposes the button role and takes its accessible name from its content.
  The decorative icon is hidden with `aria-hidden="true"`.
- A disabled native button exposes its disabled state.
  If you use `aria-disabled="true"` instead, keep the click handler from acting.
  `data-state="disabled"` is a visual marker only, so pair it with `disabled` or `aria-disabled="true"`.
- The kit adds no extra ARIA attributes.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger"` | `"secondary"` | Sets `data-variant`. |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Sets `data-size`. |
| native button attributes | | | Passed through, including `disabled`, `type`, `onClick`, and `aria-*`. |
| `children` | React node, Vue slot, Svelte snippet | | The label. |

- The bindings render `<button type="button" data-component="button" data-variant={variant} data-size={size}>` and add the attributes of the component API.
- The bindings do not override `type` when you pass one.
- The bindings render a native button and add no headless library.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a button for actions such as approve, export, clear, or open.
- Use the primary variant for the main action of a view.
  Show at most two primary buttons in one view.
- Use secondary for the common action and ghost for quiet inline actions.
  Use danger for destructive actions and name the object, such as "Clear names".
- Use an icon button for row actions and compact controls, not a text button with a hidden label.
- Do not use a button for navigation when a link fits.
- Do not add hover lifts, decorative gradients, or shadows outside the elevation tokens.
- Write a concrete label that names the action and the object.
  Do not use exclamation marks or hype words.
