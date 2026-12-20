# Navigation list

A navigation list is a vertical list of links for a sidebar or a settings column.
Use it to move between pages or sections.
The root is a `<nav>` with `data-component="nav-list"`.

## Anatomy

```html
<nav data-component="nav-list" aria-label="Settings">
  <a href="/statements" aria-current="page">Statements</a>
  <a href="/vendors">Vendors</a>
  <a href="/settings">Settings</a>
</nav>
```

- The `<nav>` element is the root.
  It carries `data-component="nav-list"` and `aria-label`.
- Children are `<a>` elements with `href`.
  Mark the current page with `aria-current="page"`.
- An icon can sit inside a link before its text.
  The link uses a 10px gap between the icon and the text.
- The `.nav` class is an alias for the root.
  `.nav a` matches the links.

## Variants

- Navigation list has one visual style.
  The current page is marked with `aria-current="page"` and receives the selected tint.
- In app mode, `app.css` adds `gap: 2px` between `.nav` links and sizes inline SVG icons to 15px by 15px in `var(--ink-faint)`.

## Sizes

- The root uses `display: flex` and `flex-direction: column`.
- Each link uses `display: flex`, `align-items: center`, `gap: 10px`, `min-height: 30px`, `padding: 0 8px`, `border-radius: var(--radius-md)` (6px), and `color: var(--ink-muted)`.
- The links keep the body font at `var(--text-base)` and inherit `var(--leading-base)`.
- Navigation list has no size attribute.
  The kit defines one height.

## States

- Rest: `var(--ink-muted)` text with no fill.
- Hover: `background-color: var(--overlay-hover)` and `text-decoration: none`.
  The global link hover underline is removed inside the list.
- Current page: a link with `aria-current="page"` uses `background-color: var(--accent-selected)` and `color: var(--ink)`.
- Focus-visible: the global link ring, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Pressed, disabled, invalid, checked, and open do not apply.
  The kit adds no transition to navigation links.
- A link is never styled as disabled.
  Remove the `href` only when the link is truly unavailable, and state why in the text.

## Keyboard

- The links are native anchors.
  Tab and Shift+Tab move through them in source order.
- Enter activates the focused link.
- The kit adds no arrow-key roving focus.
  A navigation list is a list of links, not a tablist or a menu.
- The current page link stays focusable.

## Screen reader

- The `<nav>` element is a navigation landmark and takes its name from `aria-label`.
  Give every navigation list a name, such as "Settings" or "Workspace".
- Each link exposes the link role and takes its name from its text.
- `aria-current="page"` tells assistive technology which link is the current page.
- Inline icons are decorative and carry `aria-hidden="true"`.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | required | Becomes `aria-label` on the `<nav>`. |
| `class`/`className` | `string` | | Layout only. |
| `children` | React node, Vue slot, Svelte snippet | | The anchor elements. |

- The bindings render `<nav data-component="nav-list" aria-label={label}>`.
- The bindings render a native nav and anchors.
  They add no headless library.
- The bindings do not add `aria-current`.
  Set it on the current anchor yourself.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a navigation list for sidebar links and settings links.
- Mark the current page with `aria-current="page"` and use `--accent-selected` with `--ink`.
  Do not mark a link with a colored bar.
- Use tabs for sibling views inside one page, and a menu for a list of actions.
- Do not use a navigation list for actions.
  Use buttons.
- Do not put more than one line of text in a link.
  Use a short page or section name.
- Do not use colored letter avatars or emoji in navigation links.
