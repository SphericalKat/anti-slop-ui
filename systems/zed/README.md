# Zed system

This folder ports the interface of the [Zed editor](https://github.com/zed-industries/zed) to CSS.
It uses the same markup as the main system, so the React, Vue, Svelte, and plain HTML components work with it.

## Use it

Load these files instead of the files in `bindings/css`:

```html
<link rel="stylesheet" href="systems/zed/tokens.css">
<link rel="stylesheet" href="systems/zed/primitives.css">
<link rel="stylesheet" href="systems/zed/app.css">
```

`app.css` is optional.
It holds the window layout: title bar, side panels, tab bar, and status bar.

Set `data-color-scheme` to `light` or `dark` on the `html` element.
Open `examples/zed.html` for a full page.

## License

The files in this folder adapt GPL code, so they use the GNU General Public License, version 3 or later.
See `LICENSE`.
The colors come from the One theme, which uses the MIT license.
See `LICENSE-ONE-THEME`.
The rest of this repository uses the MIT license.
If you distribute a product that includes these files, read the GPL terms first.

## Sources

All values come from Zed commit `424843ec`.

| Part | Zed file |
| --- | --- |
| Colors | `assets/themes/one/one.json` |
| Buttons and icon buttons | `crates/ui/src/components/button/button_like.rs`, `icon_button.rs` |
| Segmented control | `crates/ui/src/components/button/toggle_button.rs` |
| Switch and checkbox | `crates/ui/src/components/toggle.rs` |
| Text input | `crates/ui_input/src/input_field.rs` |
| Select | `crates/ui/src/components/dropdown_menu.rs` |
| Menu and popover | `crates/ui/src/components/context_menu.rs`, `crates/ui/src/traits/styled_ext.rs` |
| Navigation list | `crates/ui/src/components/tree_view_item.rs` |
| Tabs | `crates/ui/src/components/tab.rs`, `tab_bar.rs` |
| Table | `crates/ui/src/components/data_table.rs` |
| Dialog | `crates/ui/src/components/modal.rs`, `crates/ui/src/styles/elevation.rs` |
| Tag and status dot | `crates/ui/src/components/chip.rs`, `indicator.rs` |
| Callout | `crates/ui/src/components/callout.rs` |
| Settings rows and search | `crates/settings_ui/src/settings_ui.rs` |

## Button names

| This project | Zed |
| --- | --- |
| `primary` | Tinted, accent |
| `secondary` | Outlined |
| `ghost` | Subtle |
| `danger` | Tinted, error |

## Differences from Zed

- Some text colors are darker or lighter, to reach a contrast of 4.5:1.
  Each one has a `contrast` comment in `tokens.css` with the Zed value.
- Tags and section headings use the interface font.
  Zed uses the editor font there.
- Buttons without a border show a 1px outline on keyboard focus.
  Zed changes only their background.
- Line heights are whole pixels.
  Zed rounds them to the pixels of the display.
- The focus color of the dark theme has a contrast of about 2.5:1 against the panel.
  This is the Zed value.

## Linter

When building a page with Zed, follow the content and restraint rules in `AGENTS.ui.md`:

- Do not put status dots inside tags or add decorative "Active" / "Live" chips on healthy defaults.
- Keep headers and panes to concise labels without filler subheadings or invented audit captions.
- Keep segmented controls and tabs unclipped, with concentric radii.
