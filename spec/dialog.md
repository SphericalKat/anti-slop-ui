# Dialog

A dialog is a modal surface for a confirmation, a short form, or a focused task.
In plain HTML the root is a native `<dialog>` with `data-component="dialog"`.
In the framework bindings the headless library renders an overlay and a content element with the same `data-component="dialog"`.

## Anatomy

### Native dialog

```html
<dialog data-component="dialog" aria-labelledby="clear-title">
  <header data-slot="header">
    <h2 id="clear-title">Clear learned names?</h2>
  </header>
  <div data-slot="body">
    <p>Forget all 38 bank names Tally learned. Matching gets less accurate until you confirm them again.</p>
  </div>
  <footer data-slot="footer">
    <button type="button" data-component="button">Cancel</button>
    <button type="button" data-component="button" data-variant="danger">Clear names</button>
  </footer>
</dialog>
```

- The `<dialog>` element is the root.
  It carries `data-component="dialog"`.
- Leave the native dialog closed in the markup.
  Call `showModal()` from your script to open it and `close()` to dismiss it.
- `[data-slot="header"]` holds the title.
  The header carries a 0.5px `var(--rule)` bottom border.
- `[data-slot="body"]` holds the message or form controls.
- `[data-slot="footer"]` holds the actions.
  The footer carries a 0.5px `var(--rule)` top border.
- Give the dialog an accessible name with `aria-labelledby` pointing to the title, or with `aria-label`.

### Headless dialog

- The framework bindings portal an overlay element with `data-slot="dialog-overlay"` and a content element with `data-component="dialog"`.
- The overlay rule is `position: fixed`, `inset: 0`, `z-index: 40`, and `background: var(--scrim)`.
- The content is a plain `<div>`, not a native `<dialog>`.
  The rule `[data-component="dialog"]:not(dialog)` adds `position: fixed`, `inset: 0`, `height: fit-content`, and `z-index: 50`.
  Together with `margin: auto` from the base rule, the content centers in the viewport above the overlay.
- The base rule applies to both forms: `width: min(32rem, calc(100vw - var(--space-6)))`, `max-width: 100%`, `margin: auto`, `padding: 0`, `border: 0`, `border-radius: var(--radius-dialog)` (12px), `background: var(--surface)`, `color: var(--ink)`, and `box-shadow: var(--elevation-overlay)`.
- The native `::backdrop` uses `background: var(--scrim)`.
  The headless content has no backdrop; the overlay element draws `var(--scrim)`.
- The framework `DialogContent` renders the portal, the overlay, and the content surface.
  `DialogHeader`, `DialogBody`, and `DialogFooter` render the `header`, `body`, and `footer` slots.
  `DialogTitle` renders the library title element, such as an `<h2>`, and carries `data-slot="title"` where the attributes fall through.
- The bindings export no description part.
  Put explanatory text in `DialogBody`.

## Variants

- Native dialog: the `<dialog>` element opened with `showModal()`.
- Headless dialog: the library overlay and content elements used by the React, Vue, and Svelte bindings.
- Both share the surface, slots, radius, and elevation.
  There is no variant prop.

## Sizes

- The dialog is `width: min(32rem, calc(100vw - var(--space-6)))` and `max-width: 100%`.
  It narrows on small viewports.
- Header, body, and footer use `padding: var(--space-4) var(--space-5)` (16px 24px).
- The body stacks its children with `display: flex`, `flex-direction: column`, and `gap: var(--space-3)` (12px).
- The footer aligns actions to the end with `display: flex`, `justify-content: flex-end`, and `gap: var(--space-2)` (8px).
- Dialog has no size prop.
  The kit defines one width.

## States

- Rest: `var(--surface)` fill, `var(--ink)` text, and `var(--elevation-overlay)` shadow.
- Open: the native dialog shows through `showModal()`.
  The headless dialog mounts through the library.
  The kit adds no open style to the surface.
- Closed: the native dialog is hidden by the browser.
  The headless library removes or hides the overlay and content.
- Focus-visible: buttons and other focusable controls inside the dialog keep their own focus rings.
- Hover, pressed, disabled, invalid, and checked belong to the controls inside the dialog.
- The kit adds no transition or animation to the dialog.

## Keyboard

### Native dialog

- `showModal()` opens the dialog in the top layer, moves focus into it, and makes the rest of the page inert.
- Tab and Shift+Tab move focus among the focusable elements inside the dialog.
- Escape fires the native cancel behavior and closes the dialog.
  Listen for `cancel` if you need to intercept it.
- Closing the dialog returns focus to the element that was focused before it opened.
- Enter and Space activate the focused button inside the dialog through native button behavior.

### Headless dialog

- The framework bindings use Radix UI Dialog in React, Reka UI Dialog in Vue, and Bits UI Dialog in Svelte.
- The headless library implements the WAI-ARIA modal dialog pattern.
- `DialogTrigger` opens the dialog on click, Enter, or Space.
  The child you pass must be focusable, such as a `<Button>`.
- On open, focus moves into the dialog to the first focusable control.
  Tab and Shift+Tab stay inside the dialog and wrap at the ends.
- Escape closes the dialog and returns focus to the trigger.
  `DialogClose` closes it from a button inside.
- A pointer press on the overlay closes the dialog by default.
  The content is modal, so the page behind it is inert to pointer and assistive technology.
- Enter and Space activate the focused control inside the dialog.

## Screen reader

### Native dialog

- The native `<dialog>` opened with `showModal()` exposes the dialog role and makes the rest of the page inert.
- `aria-labelledby` names the dialog from its title.
  `aria-label` is the fallback when there is no visible title element.
- `aria-describedby` on the dialog can point to the body text when the message is short.

### Headless dialog

- The library sets `role="dialog"` and `aria-modal="true"` on the content.
  It hides the rest of the page from assistive technology while the dialog is open.
- The library connects the content to `DialogTitle` with `aria-labelledby`.
  Pass a title in every dialog.
- The trigger carries `aria-haspopup="dialog"` and `aria-expanded` from the library.
- The kit sets `data-component="dialog"` on the content and `data-slot="dialog-overlay"` on the overlay.
  The `header`, `body`, and `footer` slots are styling hooks.
  `data-slot="title"` marks the library title where the attributes fall through.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Dialog` | `open?`, `defaultOpen?`, `onOpenChange?`, `children` | The library dialog root with no extra DOM. |
| `DialogTrigger` | Attributes of the trigger, `children` (one focusable child) | The library trigger composed around its single child, with no extra wrapper element. |
| `DialogClose` | Attributes of the close control, `children` (one focusable child) | The library close composed around its single child, with no extra wrapper element. |
| `DialogContent` | `class`/`className`, `children` | The portal with the library overlay carrying `data-slot="dialog-overlay"` and the library content carrying `data-component="dialog"`. |
| `DialogHeader` | `class`/`className`, `children` | `<div data-slot="header">`. |
| `DialogTitle` | `children` | The library title, such as an `<h2>`, with `data-slot="title"` where the attributes fall through. |
| `DialogBody` | `class`/`className`, `children` | `<div data-slot="body">`. |
| `DialogFooter` | `class`/`className`, `children` | `<div data-slot="footer">`. |

- The library supplies the overlay element and the content element.
  The bindings add the kit slots and `data-component="dialog"`.
- Controlled and uncontrolled use both work through `open`, `defaultOpen`, and `onOpenChange`.
- The components render without browser globals during server rendering.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use a dialog for a confirmation that needs attention, such as "Clear learned names?", or for a short form.
- Write a title that asks the question or names the task.
  Use the body to state what happens and what you keep.
- Put the safe action first and the primary or danger action last in the footer.
  Use a danger button for a destructive confirmation.
- Use `--radius-dialog` (12px) only on a dialog.
  Do not reuse it on another component.
- Do not use a dialog for a simple message that a toast or an inline hint can carry.
- Do not nest dialogs or use a dialog for page navigation.
- Do not fill the dialog with a status color or add decorative gradients, glows, or shadows outside the tokens.
