# anti-slop-ui

anti-slop-ui is a drop-in CSS kit and linter for interfaces built by coding agents.
It ships tokens, primitives, two visual modes, local IBM Plex fonts, and two lint gates.

## Quickstart

Install Bun.

Run the example server:

```sh
bun install
bun run preview
```

Open `http://localhost:4173/examples/`.

Create a kit in another project:

```sh
bun src/cli.ts init ./my-project --mode app
```

Load the copied files in this order:

```html
<link rel="stylesheet" href="anti-slop/tokens.css">
<link rel="stylesheet" href="anti-slop/primitives.css">
<link rel="stylesheet" href="anti-slop/app.css">
<script src="anti-slop/select.js" defer></script>
```

Set the mode, scheme, and accent on `<html>`:

```html
<html data-ui-mode="app" data-color-scheme="light" data-accent="teal">
```

Use `data-accent="teal"`, `green`, `plum`, `vermilion`, or `graphite`.

## Modes

App mode uses a sidebar, a sheet, a 48px top bar, and dense ledger rows.

Landing mode uses a paper surface, a 56px header, start-aligned sections, and hairline bands.

Both modes use the same tokens and primitives.

## Fonts

The kit bundles IBM Plex Sans Variable for interface text.

It bundles IBM Plex Mono for code only.

`init` copies the fonts to `anti-slop/fonts/`.

## Components

Use `data-component` for buttons, inputs, selects, fields, switches, checkboxes, tabs, dialogs, toasts, tags, status dots, menus, and popovers.

Use `.tw > .tbl` for ledger tables.

Use `.group` and `.row` for settings and list rows.

Use `.num` for amounts, dates, counts, and IDs.

Use native `<select data-component="select">` controls.

Load `select.js` to replace them with the OpenCode-style trigger and listbox.

The native select remains available when JavaScript is disabled.

## Rules

| ID | Gate | What it catches |
| --- | --- | --- |
| V1-gradients | Static and DOM | Gradients outside `--sheen*` and `--layer-*` token layers |
| V2-raw-colors | Static | Raw color values outside `tokens.css` |
| V3-glass-blur | Static and DOM | Glass, blur, and backdrop effects |
| V4-shadows-glows | Static and DOM | Shadows outside elevation and text-shadow tokens |
| V5-oversized-radius | Static and DOM | Radius values above 10px, except 12px dialogs |
| V6-decorative-icons-stock | Static | Icon fonts, stock art, and placeholder image services |
| V7-emoji | Static and DOM | Emoji in interface copy |
| V8-headline-slop | Static | Eyebrows, pills above headings, uppercase tracking, and colored heading text |
| V11-motion-slop | Static | Decorative motion and hover transforms |
| V12-focus-kill | Static | Removed focus indicators |
| C1-hype-copy | Static and DOM | Hype language |
| C2-stock-frames | Static and DOM | Generic marketing calls to action |
| C4-exclamations | Static and DOM | Exclamation marks in interface copy |
| C5-placeholders | Static and DOM | Placeholder names and domains |
| C6-step-numbers | Static and DOM | Zero-padded step counters |
| D1-single-h1 | DOM | Pages without exactly one visible `h1` |
| D2-start-aligned | DOM | Centered copy inside `main` |
| D3-section-bands | DOM | Landing pages without one to five section bands |
| D4-primary-ctas | DOM | Views with more than two primary buttons |
| D5-contrast | DOM | Text below WCAG 2.2 AA contrast |
| D6-mono-decoration | DOM | Monospace text outside code elements |
| D7-stat-cards | DOM | Oversized number tiles arranged as stat cards |
| D8-type-scale | DOM | Off-scale sizes, weights, or letter spacing |
| D9-letter-avatars | DOM | Chromatic one- or two-letter avatars |

Run the static gate:

```sh
bun src/cli.ts check examples/ templates/
```

Run the rendered gate:

```sh
bun src/cli.ts check:dom examples/app.html --mode app --scheme dark --accent vermilion
```

## Limits

The linter checks source patterns and the rendered page state that you provide.

It does not inspect server responses or application data.

It does not replace keyboard, screen-reader, or real-device testing.

The DOM gate needs Playwright and Chromium.

## Attribution

The control geometry and states port OpenCode UI styles.

OpenCode is distributed under the MIT license.

The bundled IBM Plex fonts are distributed under the SIL Open Font License 1.1.

See `templates/THIRD_PARTY.md` for the notices.
