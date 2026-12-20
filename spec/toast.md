# Toast

A toast is a short result message that appears after an action.
Use it to confirm a result such as "Approved 212 matches." or "Statement saved."
The root is a `<div>` with `data-component="toast"`.

## Anatomy

```html
<div data-component="toast" role="status">
  <span data-component="status-dot" data-variant="success" aria-hidden="true"></span>
  <span>Approved 212 matches.</span>
</div>
```

- The `<div>` with `data-component="toast"` is the root.
  It uses `display: flex`, `align-items: center`, `gap: var(--space-2)` (8px), `max-width: 24rem`, `padding: var(--space-3) var(--space-4)` (12px 16px), `border-radius: var(--radius-lg)` (8px), `background: var(--surface)`, `color: var(--ink)`, and `box-shadow: var(--elevation-overlay)`.
- The first child is a status dot, such as `<span data-component="status-dot" data-variant="success" aria-hidden="true"></span>`.
  Inside a toast the dot adds `margin-top: 2px`.
- The message follows in a `<span>`.
  Keep it to one short result sentence.
- Set `role="status"` for neutral, info, and success messages.
  Set `role="alert"` for warning and danger messages so assistive technology announces them at once.
- The plain HTML toast has no close button and no timer.
  Your script shows and hides it.

## Variants

| `variant` | Dot variant | Svelte role |
| --- | --- | --- |
| `neutral` (default) | `neutral` | `status` |
| `info` | `info` | `status` |
| `success` | `success` | `status` |
| `warning` | `warning` | `alert` |
| `danger` | `danger` | `alert` |

- The variant sets the status dot fill.
  The toast surface stays neutral in every variant.
- You can show status with the dot beside text, or with status-colored text.
  Do not fill the whole toast with a status color.

## Sizes

- The toast has one size: at most 24rem wide, 12px by 16px padding, 8px gap, and radius 8px.
- The status dot is 6px square and is the same dot as in `status-dot.md`.
- The toast has no size prop.
  Long messages wrap inside the 24rem maximum width.

## States

- Rest: `var(--surface)` fill, `var(--ink)` text, and `var(--elevation-overlay)` shadow.
- Open and closed: the headless library mounts the toast while open and removes or hides it when closed.
  It sets `data-state="open"` or `data-state="closed"`.
  The kit adds no open or closed style to the toast.
- In Svelte the presentational `Toast` renders while `open` is not `false`.
  It starts no auto-dismiss timer.
- Hover, pressed, disabled, invalid, and checked do not apply to the toast surface.
  Buttons inside the toast keep their own states.
- The kit adds no transition or animation to the toast.

## Keyboard

- The plain HTML toast takes no focus and needs no keyboard interaction.
- The toast message is read by assistive technology through its live region role.
  It does not interrupt the control you are using.
- Keep any action inside a toast as a native button or link with an accessible name.
  A close control is a button with an accessible name such as "Dismiss".
- In the framework bindings the headless library owns the toast region, open state, and dismissal.
  The React bindings use Radix UI Toast and the Vue bindings use Reka UI Toast.
  The Svelte toast is presentational and has no library.
- The Svelte toast accepts `open`, `defaultOpen`, `onOpenChange`, and `duration`, but it starts no timer and closes only when the parent stops rendering it.
  `bindings/svelte/README.md` documents this difference.

## Screen reader

- Plain HTML: `role="status"` makes the toast a polite live region.
  `role="alert"` makes warning and danger messages assertive.
  The message text is announced when the toast appears.
- The status dot is `aria-hidden="true"`.
  The text states the status, so the dot never carries meaning alone.
- Framework bindings: the library renders the toast root with its live region role and attributes.
  The bindings set `data-component="toast"` on that root.
  In Svelte the `Toast` renders a plain `<div>` with `role="alert"` for warning and danger and `role="status"` otherwise.
- The bindings inline the status dot markup inside the toast so the toast does not depend on the actions group.

## Framework bindings

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `"neutral" \| "info" \| "success" \| "warning" \| "danger"` | `"neutral"` | Sets the status dot variant; in Svelte it also sets the role. |
| `open` | `boolean` | | Controlled open state; in Svelte the toast renders while `open` is not `false`. |
| `defaultOpen` | `boolean` | `true` | Initial open state when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | | Called when the toast opens or closes. |
| `duration` | `number` | | Auto-dismiss duration in milliseconds where the library supports it; Svelte ignores it. |
| `class`/`className` | `string` | | Layout only. |
| `children` | React node, Vue slot, Svelte snippet | | The message. |

- `ToastProvider` wraps the library toast provider and viewport.
  The React bindings render `Toast.Provider` with `Toast.Viewport`, the Vue bindings render `ToastProvider` with `ToastViewport`, and the Svelte bindings render the children followed by an empty `<div data-slot="toast-viewport">` overlay.
- `Toast` renders the library toast root with `data-component="toast"`, the role and live attributes from the library, the status dot, and `<span>{children}</span>`.
- In Svelte `Toast` renders `<div data-component="toast" role={variant === "danger" || variant === "warning" ? "alert" : "status"}>` while `open` is not `false`.
  It has no auto-dismiss timer.
- Controlled and uncontrolled use both work through `open`, `defaultOpen`, and `onOpenChange`.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a toast for a short result message after an action, such as "Approved 212 matches." or "Statement saved."
- Keep the surface neutral and state the status with the dot and the words.
- Use a field error for a value that needs correction, and a dialog for a result that needs a decision.
- Do not rely on the dot alone.
  Always pair it with text.
- Do not put more than one action in a toast.
  Do not use a toast for critical errors that must block the page.
- Do not use emoji or exclamation marks in the message.
