# @anti-slop-ui/tailwind

`@anti-slop-ui/tailwind` is the Tailwind CSS v4 entry for anti-slop-ui.
It loads Tailwind, the kit tokens, the kit primitives, and the generated theme through one import.
Every utility compiles to a kit variable such as `var(--surface)`, so utilities follow `data-color-scheme` and `data-accent` without a rebuild.

## Install

The packages are not on npm yet.
Install them from a checkout of this repository with `file:` paths.
Replace `/path/to/anti-slop-ui` with the path to your checkout.

Add these entries to `package.json`:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css",
    "@anti-slop-ui/tailwind": "file:/path/to/anti-slop-ui/bindings/tailwind"
  },
  "devDependencies": {
    "@tailwindcss/vite": "4.3.5",
    "tailwindcss": "4.3.5",
    "vite": "8.4.4"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/tailwind` depends on `@anti-slop-ui/css@0.1.0`.
npm links the root `file:` dependency for that edge, so you can drop `overrides` when you use npm.

## Use with Vite

Add the Tailwind Vite plugin in `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

Import the entry from your stylesheet:

```css
/* src/style.css */
@import "@anti-slop-ui/tailwind/index.css";
```

Import that stylesheet once from your app entry:

```ts
// src/main.ts
import "./style.css";
```

Set the scheme and accent on `<html>`:

```html
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
```

Build with `bunx vite build` and preview the result with `bunx vite preview`.
Vite bundles the IBM Plex fonts and rewrites the `@font-face` URLs for you.

## Use with the Tailwind CLI

Install the CLI instead of the Vite plugin:

```sh
bun add -d @tailwindcss/cli@4.3.5
```

Keep the same `src/style.css` entry, and link the built stylesheet from your HTML:

```html
<link rel="stylesheet" href="./dist/style.css" />
```

Build the stylesheet from your project root, then copy the fonts next to it:

```sh
bunx @tailwindcss/cli -i ./src/style.css -o ./dist/style.css --minify
cp -R node_modules/@anti-slop-ui/css/fonts ./dist/fonts
```

The CLI scans the current directory for class names.
It leaves font URLs relative to the output stylesheet, so the `fonts` folder must sit beside the output file.

## Entry files

- `index.css` imports `tailwindcss`, `@anti-slop-ui/css/tokens.css`, `@anti-slop-ui/css/primitives.css`, and `./theme.css` in that order.
- `theme.css` holds the generated theme: `@theme` clears the default namespaces, and `@theme inline` maps each kit token to its utility.

Import `@anti-slop-ui/tailwind/index.css` only.
The entry already loads the tokens and primitives, so do not import them again.

## Utilities

### Colors

Every color role in `tokens.css` has a `--color-<role>` theme entry.
Use it with `bg-<role>`, `text-<role>`, `border-<role>`, `ring-<role>`, `fill-<role>`, `stroke-<role>`, and the other color utilities.

Surfaces: `bg-surface`, `bg-surface-menu`, `bg-surface-subtle`, `bg-well`, `bg-tag`, `bg-control-fill`, `bg-switch-track`, `bg-switch-thumb`, `bg-switch-thumb-on`, `bg-accent-contrast`, `bg-checkbox-icon`.
Text and icons: `text-ink`, `text-ink-muted`, `text-ink-faint`, `text-icon-base`, `text-icon-muted`.
Lines and overlays: `border-rule`, `bg-overlay-hover`, `bg-overlay-pressed`, `bg-overlay-contrast-hover`, `bg-overlay-primary-hover`, `bg-overlay-primary-pressed`, `bg-scrim`.
Status: `bg-state-info-bg`, `text-state-info-fg`, `bg-state-success-bg`, `text-state-success-fg`, `bg-state-warning-bg`, `text-state-warning-fg`, `bg-state-danger-bg`, `text-state-danger-fg`.
Accent: `bg-bg`, `bg-accent`, `ring-accent-ring`, `text-accent-text`, `bg-accent-selected`, `ring-focus`.

### Elevation

Use `shadow-edge`, `shadow-control`, `shadow-input`, `shadow-input-hover`, `shadow-floating`, `shadow-elements`, `shadow-checkbox`, `shadow-checkbox-hover`, `shadow-checkbox-checked-hover`, `shadow-primary`, `shadow-thumb`, `shadow-switch-off`, `shadow-switch-on`, `shadow-overlay`, and `text-shadow-primary`.

### Radius

Use `rounded-0`, `rounded-xs`, `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-xl`, and `rounded-dialog`.
`rounded-xl` is the 10px token, and `rounded-dialog` is the 12px token for dialogs.

### Type

Use `text-sm`, `text-base`, `text-md`, `text-lg`, and `text-xl`.
Each size utility sets the token size and its paired line height, such as 12px and 18px for `text-sm`.
Use `leading-sm`, `leading-base`, `leading-md`, `leading-lg`, and `leading-xl` to set a line height alone.
Use `font-sans` and `font-mono` for families, `font-body`, `font-label`, and `font-title` for the 440, 530, and 600 weights, and `tracking-control` for control labels.
Use `ease-out` for the kit easing curve.

## Theme switching

Set `data-color-scheme` to `light` or `dark`, and `data-accent` to `teal`, `green`, `plum`, `vermilion`, or `graphite` on `<html>`.
Utilities read the kit variables at use time, so a class such as `bg-bg`, `bg-surface`, or `bg-accent` follows the new scheme and accent without a rebuild.

## Limits

The theme clears Tailwind's default color, shadow, text-shadow, radius, text, leading, font, and font-weight scales.
Raw palette utilities such as `bg-blue-500` and `text-white` produce no CSS, and the linter rejects them with `V2-raw-colors`.
Scale utilities outside the kit, such as `rounded-2xl`, `shadow-md`, and `text-3xl`, also produce no CSS, and the linter rejects them.
Tailwind's static utilities such as `rounded-full` and `bg-gradient-to-r` still compile, and the linter rejects them with `V5-oversized-radius` and `V1-gradients`.

The kit primitives stay unlayered, so their rules win over Tailwind's preflight and utilities on the same element and property.
Use utilities for page layout and text.
Kit components own their control styling, so do not restyle controls with utilities.
