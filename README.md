# anti-slop-ui

anti-slop-ui is a design system for interfaces built by coding agents.
It ships design tokens, shared component CSS, a Tailwind CSS v4 theme, React, Vue, and Svelte bindings, one spec per component, and a linter with a static gate and a rendered DOM gate.
The control styles, geometry, and states follow OpenCode, and a pixel parity harness compares every control against the vendored OpenCode CSS.

## Layout

| Path | What it holds |
| --- | --- |
| `tokens/tokens.json` | The DTCG source of truth for colors, accents, elevation, gradient layers, and scales. |
| `src/build-tokens.ts` | The generator that writes `bindings/css/tokens.css` and `bindings/tailwind/theme.css`. |
| `src/build-registry.ts` | The generator that writes `registry/r/anti-slop.json` with the shadcn CLI. |
| `bindings/css/` | The `@anti-slop-ui/css` package: tokens, primitives, `app.css`, `landing.css`, `select.js`, and the IBM Plex fonts. |
| `bindings/tailwind/` | The `@anti-slop-ui/tailwind` package: the `index.css` entry and the generated `theme.css`. |
| `bindings/react/` | The `@anti-slop-ui/react` package: React components on Radix UI primitives. |
| `bindings/vue/` | The `@anti-slop-ui/vue` package: Vue components on Reka UI primitives. |
| `bindings/svelte/` | The `@anti-slop-ui/svelte` package: Svelte components on Bits UI primitives. |
| `registry/` | The shadcn registry source and the built `registry/r/anti-slop.json` item. |
| `spec/` | One spec per component: anatomy, variants, sizes, states, keyboard, screen reader, and framework bindings. |
| `tests/parity/` | The pixel parity harness, the vendored OpenCode CSS, and the framework adapters. |
| `examples/` | Static app and landing pages built with the kit. |
| `systems/` | Pixel-verified CSS copies of real open-source UIs (`kumo`, `zed`) mapped onto the shared markup. |
| `evals/` | Agent eval runs (`evals/<run>/<case>/`) and saved human review verdicts (`reviews.json`, `reviews.jsonl`). |
| `src/` | The token and registry generators, the linter gates, the preview server, the human review server, and `init`. |

## How the pieces relate

- `tokens/tokens.json` is the only place that defines raw colors, shadows, gradients, and scales.
  `src/build-tokens.ts` reads it and generates `bindings/css/tokens.css` for CSS consumers and `bindings/tailwind/theme.css` for Tailwind CSS v4.
  Do not edit the generated files by hand. Run `bun run build`.
- `bindings/css/primitives.css` styles components through data attributes such as `data-component`, `data-slot`, `data-variant`, `data-size`, `data-appearance`, and `data-state`.
  `app.css` and `landing.css` add the two page layouts.
  `select.js` progressively enhances native selects.
- `bindings/tailwind/theme.css` maps each kit token to a Tailwind utility, so utilities compile to `var(--token)` and follow `data-color-scheme` and `data-accent` at runtime.
- `bindings/react`, `bindings/vue`, and `bindings/svelte` render the same data attributes and accept only layout `class`/`className`.
  The shared CSS owns all control styling.
- `spec/<component>.md` documents each component's DOM, states, accessibility, and framework props.
  `DESIGN.md` states the rules that apply to every page, and `AGENTS.ui.md` turns those rules into instructions for coding agents.
- `tests/parity/` renders the kit CSS, each framework binding, and the vendored OpenCode CSS, screenshots each control, and compares pixels.
  `src/cli.ts` provides the static and rendered lint gates and `init`.

## Quick start

Run `bun install` once in this repository.
The quick starts install the packages from your checkout with `file:` paths.

### CSS

Copy the kit into a project:

```sh
bun src/cli.ts init ./my-project --stack css --mode app
```

`init` copies `tokens.css`, `primitives.css`, `app.css`, `select.js`, the fonts, `DESIGN.md`, and the bundled linter into `my-project/anti-slop/`.
It writes `my-project/AGENTS.ui.md` and adds the `lint:ui` script to `my-project/package.json`.
Use `--mode landing` to copy `landing.css` instead of `app.css`.

Load the stylesheets in this order and load `select.js` with `defer`:

```html
<link rel="stylesheet" href="anti-slop/tokens.css">
<link rel="stylesheet" href="anti-slop/primitives.css">
<link rel="stylesheet" href="anti-slop/app.css">
<script src="anti-slop/select.js" defer></script>
```

Set the mode, scheme, and accent on `<html>`:

```html
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
```

Use `data-ui-mode="landing"` with `landing.css` for editorial pages.
Use `data-color-scheme="light"` or `"dark"`.
Use `data-accent="teal"`, `"green"`, `"plum"`, `"vermilion"`, or `"graphite"`.

### Tailwind

```sh
bun src/cli.ts init ./my-project --stack tailwind --mode app
```

`init` copies the tokens, primitives, mode stylesheet, fonts, generated `theme.css`, and a local `anti-slop/tailwind.css` entry into `my-project/anti-slop/`.
Install Tailwind CSS v4 and its Vite plugin or CLI, then import the entry from `src/style.css`:

```css
/* src/style.css */
@import "../anti-slop/tailwind.css";
@import "../anti-slop/app.css";
```

For a root-level CSS entry, use `./anti-slop/` instead of `../anti-slop/`.

To use the packages directly instead, install `@anti-slop-ui/tailwind` and `@anti-slop-ui/css` from your checkout and import `@anti-slop-ui/tailwind/index.css`.
See `bindings/tailwind/README.md` for the Vite and CLI setup, the utility names, and the limits.

### React

Install the React package and the CSS package from your checkout.
Add these entries to `package.json` and replace `/path/to/anti-slop-ui` with the path to your checkout:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css",
    "@anti-slop-ui/react": "file:/path/to/anti-slop-ui/bindings/react"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/react` depends on `@anti-slop-ui/css@0.1.0`.
Import the stylesheet once in your app entry:

```tsx
import "@anti-slop-ui/react/styles.css";
```

For a local link, also set `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts` so Vite uses one copy of React.
Import `@anti-slop-ui/css/app.css` after the binding stylesheet for the app page layout.
The shadcn registry route installs the components as source files instead:

```sh
npx shadcn@4.24.1 add /path/to/anti-slop-ui/registry/r/anti-slop.json
```

The registry route needs the `components.json` aliases described in `bindings/react/README.md`.
That README also covers page styles, the Vite dedupe setting for local packages, and an example for every component group.

### Vue

Add the packages to `package.json` with `file:` paths and run `bun install`:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css",
    "@anti-slop-ui/vue": "file:/path/to/anti-slop-ui/bindings/vue"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/vue` depends on `@anti-slop-ui/css@0.1.0`.
Import the stylesheet and mount your app:

```ts
import { createApp } from "vue";
import "@anti-slop-ui/vue/styles.css";
import "@anti-slop-ui/css/app.css";
import App from "./App.vue";

createApp(App).mount("#app");
```

For a local link, also set `resolve.dedupe: ["vue"]` in `vite.config.ts` so Vite uses one copy of Vue.
See `bindings/vue/README.md` for the full Vite config, page attributes, and an example for every component group.

### Svelte

Add the packages to `package.json` with `file:` paths and run `bun install`:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css",
    "@anti-slop-ui/svelte": "file:/path/to/anti-slop-ui/bindings/svelte"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/svelte` depends on `@anti-slop-ui/css@0.1.0`.
Import the stylesheet and mount your app:

```ts
import { mount } from "svelte";
import "@anti-slop-ui/svelte/styles.css";
import "@anti-slop-ui/css/app.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
```

For a local link, also set `resolve.dedupe: ["svelte"]` in `vite.config.ts` so Vite uses one copy of Svelte.
See `bindings/svelte/README.md` for the full Vite config, page attributes, the Svelte toast note, and an example for every component group.

## Commands

| Command | What it does |
| --- | --- |
| `bun run build` | Regenerate `bindings/css/tokens.css`, `bindings/tailwind/theme.css`, and `registry/r/anti-slop.json`. |
| `bun test` | Run the test suite: tokens, contrast, select, lint, parity scoring, and init. |
| `bun run typecheck` | Typecheck the repository and the React, Vue, and Svelte bindings. |
| `bun run parity` | Run pixel parity for CSS and every binding with an adapter. |
| `bun run parity --binding vue` | Run parity for one binding. |
| `bun run parity --binding react --group button --group icon-button` | Run parity for selected component groups. |
| `bun src/cli.ts check [paths...]` | Run the static lint gate. The default path is `.`. |
| `bun src/cli.ts check:dom <url-or-file> [--mode app\|landing] [--scheme light\|dark] [--accent <name>]` | Run the rendered DOM gate. It needs Playwright and Chromium. |
| `bun src/cli.ts init <dir> --stack css\|tailwind\|react\|vue\|svelte [--mode app\|landing] [--force]` | Copy kit files, docs, agent rules, and the linter into a project, or print the install setup for a framework stack. |
| `bun run preview` | Serve `examples/` at `http://localhost:4173/examples/`. |
| `bun run review` | Serve the human review UI at `http://127.0.0.1:4174` for `evals/`, `systems/`, and `examples/`. |

`bun run check`, `bun run check:dom`, and `bun run init` are aliases for the same CLI commands.
Run the gates on the kit itself:

```sh
bun src/cli.ts check bindings examples spec
bun src/cli.ts check:dom examples/app.html --scheme light
bun src/cli.ts check:dom examples/app.html --scheme dark
```

`check` reads markup, stylesheets, and scripts for the source rules.
`check:dom` loads the page at 1280 by 900 pixels in Chromium and reads computed styles for the DOM rules.
The static gate catches raw colors, gradients, glass, non-token shadows, oversized radii, emoji, headline slop, motion slop, removed focus rings, status dots inside tags, cyber separators (`//`, `>>`), prompt/meta leakage, and copy rules.
The DOM gate adds the single `h1`, start alignment, section bands, primary button count, contrast, mono decoration, stat cards, type scale, letter avatars, and clipped or non-concentric controls.
See `DESIGN.md` for the full rule table.
`init` with `--stack react`, `vue`, or `svelte` copies `DESIGN.md`, `AGENTS.ui.md`, and the bundled linter, and prints the install setup for that stack: the registry command and the local `file:` package setup for React, and the local `file:` package setup for Vue and Svelte.
`--force` overwrites existing kit files and the `lint:ui` script.

## Pulled systems

`systems/` holds CSS copies of real open-source interfaces mapped onto the same `data-component` markup, so agents can draw from multiple real human-crafted UIs without inventing styles from scratch.

| System | Path | Source | Notes |
| --- | --- | --- | --- |
| OpenCode (default) | `bindings/css/` | OpenCode | MIT License. Default kit with app and landing modes. |
| Kumo | `systems/kumo/` | Cloudflare Kumo | MIT License. Cloud console primitives and layout; see `systems/kumo/README.md`. |
| Zed | `systems/zed/` | Zed editor | GPLv3+ (One theme colors MIT). Editor window, panels, tabs, and 28px controls; see `systems/zed/README.md`. |

To use an alternate system in plain HTML, load its `tokens.css`, `primitives.css`, and `app.css` in place of `bindings/css/`.
Follow `AGENTS.ui.md` for content and restraint rules across every system.

## Human review and hill-climbing

Automated checks catch contrast, overflow, and known slop patterns, but human review catches taste and layout flaws.
Start the local review tool to inspect live outputs:

```sh
bun run review
```

Open `http://127.0.0.1:4174`.
The reviewer auto-discovers every `evals/<run>/<case>/index.html`, `systems/*/demo.html`, and `examples/*.html`.
Use `Fit`, `1440`, and `390` viewports, toggle light and dark schemes, inspect static lint findings, tag failure modes, and click `Approve` (`a`) or `Reject` (`r`) with a short note.
Verdicts save to `evals/reviews.json` and append to `evals/reviews.jsonl` so subsequent hill-climb passes can fix rejected patterns in the linter, primitives, or `AGENTS.ui.md`.

To add a new eval case, drop `index.html` and an optional `meta.json` (`{ "title", "system", "model", "prompt" }`) into `evals/<run>/<case>/` and reload the review page.

## Parity

The parity harness compares the kit against the vendored OpenCode CSS in `tests/parity/opencode/`.
It covers 180 cases: 90 cases per scheme in light and dark, across `button`, `input`, `switch`, `select`, `menu`, `icon-button`, and `checkbox`.
For each case, the harness renders both sides in Chromium at 800 by 300 pixels with device scale factor 2, captures the target box with 6px padding, and waits 260ms before the screenshot.
A case passes when the mean absolute R, G, B channel difference is at most 0.5 and at most 0.5% of pixels differ by more than 8 in any channel.
The target box width and height must match within 0.01px, and both screenshots must have the same pixel dimensions.
The 12px menu group label box is the only allowed visual deviation from OpenCode.

Run every binding with `bun run parity`, or one binding with `--binding css`, `--binding react`, `--binding vue`, or `--binding svelte`.
Filter by group with `--group`, for example `--group menu`.
The runner prints one summary line per binding and exits 1 on a failed case, a missing renderer, or an unknown binding.
See `tests/parity/README.md` for interactions and adapter authoring.

## Attribution

The control styles, geometry, token values, and menu and checkbox icons adapt OpenCode under the MIT License.
The bundled IBM Plex fonts use the SIL Open Font License 1.1.
The React, Vue, and Svelte bindings build on Radix UI, Reka UI, and Bits UI.
The Tailwind theme targets Tailwind CSS v4.
See `THIRD_PARTY.md` for the notices and license texts, and `bindings/css/fonts/OFL.txt` for the font license.
