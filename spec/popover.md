# Popover

A popover is a floating panel anchored to a trigger.
Use it for a picker that holds a search well and menu items, or for a small panel of controls.
The kit styles the surface through `data-component="popover"`.
The headless libraries supply open state, positioning, and dismiss behavior.

## Anatomy

A popover has no plain HTML markup of its own.
The framework bindings compose the trigger around your child element and portal the content to the document body.

```html
<div data-component="popover">
  <label data-component="search">
    <span aria-hidden="true">⌕</span>
    <input type="search" placeholder="Search vendors" aria-label="Search vendors">
  </label>
  <div data-component="menu-group-label">Recent</div>
  <button type="button" data-component="menu-item" role="option" aria-selected="false">
    <span data-slot="menu-item-content">Northwind Freight</span>
  </button>
  <footer>
    <button type="button" data-component="button" data-variant="primary" data-size="sm">Apply</button>
  </footer>
</div>
```

- The trigger is your own focusable element, such as `<Button>`.
  The library composes its trigger behavior onto that child with `asChild` in React, `as-child` in Vue, or the `child` snippet in Svelte.
  There is no extra wrapper element.
- `[data-component="popover"]` is the content surface.
  It carries the base popup rule: `min-width: 160px`, `padding: 2px`, `border-radius: var(--radius-md)` (6px), `background: var(--surface)`, and `box-shadow: var(--elevation-floating)`.
- The content inside the surface is up to you.
  A picker panel holds a search well, group labels, menu items or `.opt` options, and a footer.
- The `.pop` class shares the base popup rule.
  In app mode, `app.css` overrides `.pop` with a fixed 360px picker panel: `position: fixed`, `z-index: 60`, `width: 360px`, `padding: 6px`, `border-radius: var(--radius-xl)` (10px), `background: var(--surface)`, and `box-shadow: var(--elevation-floating)`.
  Its footer, search well, labels, and options have their own `.pop` rules in `app.css`.
- The kit menu surface `[data-component="menu"]` is a separate component.
  Use `data-component="menu"` for a menu and `data-component="popover"` for a popover panel.
  The two use separate rules.

## Variants

- Plain popover: the `[data-component="popover"]` surface for a small floating panel.
- App picker panel: `.pop` in app mode, with a search well, recent group, options, and a footer.
  Load `app.css` for this layout.
- The framework bindings expose one `Popover` set of parts with no variant prop.

## Sizes

- The base surface is at least 160px wide with 2px padding and radius 6px.
  Its height follows its content.
- The app picker panel `.pop` is 360px wide with 6px padding and radius 10px.
  Its search well is 30px high.
- Popover has no size prop.
  Size the trigger and the panel content with layout classes.

## States

- Rest: `var(--surface)` fill and `var(--elevation-floating)` shadow.
- Open and closed: the headless library mounts the content while open and removes or hides it when closed.
  It sets `data-state="open"` or `data-state="closed"` on the trigger and content.
  The kit adds no open or closed style to the surface.
- Focus: the surface has no focus ring of its own.
  The focused control inside keeps its own focus ring, such as the search well `:focus-within` ring or the global button ring.
- Inner controls keep their own states.
  Search wells, menu items, buttons, and inputs use their own specs.
- Hover, pressed, disabled, invalid, and checked do not apply to the popover surface.
- The kit adds no transition or animation to the popover.

## Keyboard

- The trigger is your focusable child.
  Native button keys apply: Tab focuses it, and Enter, Space, or a click opens the panel.
- The framework bindings use Radix UI Popover in React, Reka UI Popover in Vue, and Bits UI Popover in Svelte.
- The headless library implements the WAI-ARIA non-modal dialog pattern for the panel.
- On open, focus moves into the content, to the first focusable element or to the content itself.
- Tab and Shift+Tab move through the focusable controls inside the panel and then out to the page.
- Escape closes the panel and returns focus to the trigger.
- A pointer press outside the panel, or focus moving outside it, closes the panel.
- Inner controls keep their own keys, such as typing in the search well or Arrow keys in a menu.

## Screen reader

- The library sets `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` on the trigger.
  It gives the content the dialog role.
- Give the panel an accessible name with `aria-label` or `aria-labelledby` when it holds more than one control.
  The trigger label can name a simple picker.
- Inner controls keep their own roles and names: the search input is a searchbox, options are options or menu items, and buttons are buttons.
- Open and closed states come from the library's `aria-expanded`.
  The kit slots are styling hooks.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Popover` | `open?`, `defaultOpen?`, `onOpenChange?`, `children` | The library popover root with no extra DOM. |
| `PopoverTrigger` | Attributes of the trigger, `children` (one focusable child) | The library trigger composed around its single child, with no extra wrapper element. |
| `PopoverContent` | `class`/`className`, `sideOffset?`, `children` | The library portal and content with `data-component="popover"` on the content surface. |

- The library emits `data-state` and the ARIA attributes on the trigger and content.
  The kit adds `data-component="popover"` to the content surface.
- Controlled and uncontrolled use both work through `open`, `defaultOpen`, and `onOpenChange`.
- The components render without browser globals during server rendering.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a popover for a floating picker panel with a search well and options, or for a small set of controls anchored to a trigger.
- Use a menu for a short action list, a dialog for a modal task or confirmation, and a select for a form value.
- Keep the panel content quiet: a search well, group labels, options, and a footer with at most one primary button.
- Do not use a popover for critical messages, long forms, or content that must block the page.
  Use a dialog.
- Do not use the dialog radius on a popover.
  The base radius is `var(--radius-md)` and the app picker panel uses `var(--radius-xl)`.
- Do not add decorative shadows, glows, or gradients outside the tokens.
  The popover elevation is `var(--elevation-floating)`.
