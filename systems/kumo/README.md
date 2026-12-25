# Kumo system

This folder copies [Kumo](https://kumo-ui.com/), the component library from Cloudflare, to plain CSS.
It uses the same markup as the main system, so the React, Vue, Svelte, and plain HTML components work with it.

## Use it

Load these files instead of `tokens.css` and `primitives.css` in `bindings/css`:

```html
<link rel="stylesheet" href="systems/kumo/tokens.css">
<link rel="stylesheet" href="systems/kumo/primitives.css">
```

Set `data-color-scheme` to `light` or `dark` on the `html` element.

Load one layout file if you need one:

- `bindings/css/app.css` holds the layout classes of the main system.
- `systems/kumo/app.css` holds the layout of the Kumo site: sidebar, phone drawer, and component grid.

Open `systems/kumo/demo.html` for a copy of the Kumo home page.
`demo.js` runs its menus, dialogs, and toasts.

## Popups

Menus, select lists, popovers, and tooltips use the browser `popover` attribute in the demo.
Your script sets `translate` for the position and `--transform-origin` for the opening direction.
See `place()` in `demo.js`.

With the React components, set `sideOffset={8}` on `MenuContent` and `PopoverContent` to get the gap that Kumo uses.

## Names

The `--kumo-*` tokens keep the names and values from Kumo.
The shared tokens, such as `--surface` and `--ink`, point to them.

Some component options have other names here:

| This project | Kumo |
| --- | --- |
| `data-variant="danger"` on a button | `variant="destructive"` |
| `data-variant="danger-secondary"` on a button | `variant="secondary-destructive"` |
| `data-size="md"` | `size="base"` |
| `data-variant="gray"` on a tag | `variant="neutral"` on `Badge` |
| `dialog` with `data-variant="layer"` | `LayerDialog` |
| `choice-group` with `data-appearance="card"` or `"segmented"` | `Radio.Group` or `Checkbox.Group` with the same `appearance` |

An icon button without a variant uses the `ghost` style.

## Source and checks

All values come from Kumo commit `e300bc4e`, version 2.22.0.
Component styles come from `packages/kumo/src/components`.
Layout styles come from `packages/kumo-docs-astro`.

The demo page was compared with the Kumo site in Chromium, in light and dark, at two device pixels per CSS pixel.
The comparison covered 39 states for each color scheme, such as open menus, dialogs, toasts, and phone layouts.
It hid the loader and the skeleton, because they move or have a random width.
No pixel differs by more than 8 of 255 color steps, except in these places:

- The edge of the moving tab indicator, when the selected tab does not start on a whole pixel.
- The edge of the arrow in the flow diagram.

## Differences from Kumo

- Sizes use `px`.
  Kumo uses `rem`, so its sizes follow the font size setting of the browser.
- The Inter font uses `font-display: swap`.
  Kumo uses `optional`, so a first visit can show the system font there.
- Kumo draws two outlines on a focused checkbox inside a group.
  This copy draws one.
- `flow` draws a single row of steps.
  Kumo also draws branches.

This folder has no styles for these Kumo components: `Chart`, `InlineCopyText`, `DateRangePicker`, `MenuBar`, `Surface`, and the range mode of `DatePicker`.
Kumo marks `DateRangePicker`, `MenuBar`, and `Surface` as deprecated.

Kumo has no match for the `.drop`, `.pick`, and `.tbl caption` styles of the main system, so they have no style here.

## Linter

Kumo breaks some rules of this project.
Expect findings when you run the linter on this folder.

## License

Kumo uses the MIT license.
See `LICENSE`.
The Inter font uses the SIL Open Font License.
See `fonts/OFL.txt`.
The icons come from Phosphor Icons, which uses the MIT license.
See `THIRD_PARTY.md` in the root folder.

The demo page shows the Cloudflare logo, because the Kumo home page shows it.
The logo is a trademark of Cloudflare, Inc., and the MIT license does not cover it.
Do not use it in your product.
