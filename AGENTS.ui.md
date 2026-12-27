# UI rules for agents

This project uses anti-slop-ui in {{MODE}} mode with the {{STACK}} stack.
Read `anti-slop/DESIGN.md` before you build or change UI.
Set `data-ui-mode="{{MODE}}"`, `data-color-scheme="light"` or `"dark"`, and `data-accent="teal"` (or `green`, `plum`, `vermilion`, or `graphite`) on `<html>`.
The tokens follow those attributes at runtime without a rebuild.

## Stack setup

### css

- Link `anti-slop/tokens.css`, `anti-slop/primitives.css`, then `anti-slop/{{MODE}}.css` in `<head>`.
- Load `anti-slop/select.js` with `defer` on every page that has a select.
- Build pages from the primitives in `anti-slop/primitives.css` and the layout classes in `anti-slop/{{MODE}}.css`.

### tailwind

- Install Tailwind CSS v4 and its Vite plugin or CLI.
- Import `../anti-slop/tailwind.css` from `src/style.css`, then `../anti-slop/{{MODE}}.css` after it.
  For a root-level CSS entry, use `./anti-slop/` instead of `../anti-slop/`.
  `anti-slop/tailwind.css` already loads Tailwind, the tokens, the primitives, and the generated theme, so do not import those files again.
- Use theme utilities for layout and text, such as `bg-bg`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-rule`, `rounded-md`, `shadow-control`, `text-sm`, `font-label`, and `tracking-control`.
- Keep kit primitives for controls.
  Do not restyle a control with utility classes.
- Native `<select data-component="select">` works without a script.
  To get the enhanced trigger and listbox, load `select.js` with `defer` from `@anti-slop-ui/css/select.js` or copy it from the kit.

### react

- Install the kit with one route:
  - Registry: `npx shadcn@4.24.1 add <path-to-repo>/registry/r/anti-slop.json`.
    The init output prints the absolute path to the built item.
  - Local package: add `"@anti-slop-ui/react": "file:<path-to-repo>/bindings/react"` and `"@anti-slop-ui/css": "file:<path-to-repo>/bindings/css"` to `dependencies` in `package.json`, add `"overrides": { "@anti-slop-ui/css": "file:<path-to-repo>/bindings/css" }`, and run `bun install`.
    For a local Vite link, also set `resolve.dedupe: ["react", "react-dom"]` in `vite.config.ts`.
- Import the stylesheet once in your app entry: `import "@anti-slop-ui/react/styles.css";`.
  On the registry route, import the copied `anti-slop/index.css` from your project CSS instead.
- Import components from `@anti-slop-ui/react`, or from `@/components/ui` on the registry route.
- Use `className` for layout only.
- For the {{MODE}} page layout on the local package route, import `@anti-slop-ui/css/{{MODE}}.css` after the binding stylesheet, or write layout CSS with the token variables.
- On the registry route, write layout CSS with the token variables.
  The copied stylesheet loads the tokens and primitives.

### vue

- Install `@anti-slop-ui/vue` and `@anti-slop-ui/css` from your checkout.
  Add `"@anti-slop-ui/vue": "file:<path-to-repo>/bindings/vue"` and `"@anti-slop-ui/css": "file:<path-to-repo>/bindings/css"` to `dependencies` in `package.json`, add `"overrides": { "@anti-slop-ui/css": "file:<path-to-repo>/bindings/css" }`, and run `bun install`.
  For a local Vite link, also set `resolve.dedupe: ["vue"]` in `vite.config.ts`.
- Import `@anti-slop-ui/vue/styles.css` once in your app entry.
- For the {{MODE}} page layout, import `@anti-slop-ui/css/{{MODE}}.css` after the binding stylesheet, or write layout CSS with the token variables.
- Import components from `@anti-slop-ui/vue`.
- Use `class` for layout only.

### svelte

- Install `@anti-slop-ui/svelte` and `@anti-slop-ui/css` from your checkout.
  Add `"@anti-slop-ui/svelte": "file:<path-to-repo>/bindings/svelte"` and `"@anti-slop-ui/css": "file:<path-to-repo>/bindings/css"` to `dependencies` in `package.json`, add `"overrides": { "@anti-slop-ui/css": "file:<path-to-repo>/bindings/css" }`, and run `bun install`.
  For a local Vite link, also set `resolve.dedupe: ["svelte"]` in `vite.config.ts`.
- Import `@anti-slop-ui/svelte/styles.css` once in your app entry.
- For the {{MODE}} page layout, import `@anti-slop-ui/css/{{MODE}}.css` after the binding stylesheet, or write layout CSS with the token variables.
- Import components from `@anti-slop-ui/svelte`.
- Compose `MenuTrigger`, `PopoverTrigger`, `DialogTrigger`, and `DialogClose` with your own button through the `child` snippet.
- `ToastProvider` renders its children in place and adds a fixed `<div data-slot="toast-viewport">` overlay for toasts.
  The Svelte toast renders where you place it and starts no timer.
- Use `class` for layout only.

## Do

- Use only semantic roles from the tokens, such as surfaces `--bg`, `--surface`, `--surface-subtle`, `--well`, and `--tag`; text `--ink`, `--ink-muted`, and `--ink-faint`; line `--rule`; accent `--accent`, `--accent-text`, `--accent-selected`, and `--focus`; status `--state-*-bg` and `--state-*-fg`.
  Read `anti-slop/DESIGN.md` for every role.
- Build from the primitives.
  Use `data-component`, `data-slot`, `data-variant`, `data-size`, `data-appearance`, and `data-state`, plus `.tw > .tbl`, `.group`, `.row`, `.drop`, `.search`, and `.num`.
- Use the kit select for choices: the native `<select data-component="select">` with `select.js` on the css stack, or the `Select` components on framework stacks.
  Give each select an accessible name.
  Without the script, the native select still works.
- Use only these sizes: 12/18, 13/20, and 15/22 in app mode; landing mode also uses 20/28 and 32/40.
- Use only these weights: 440 for body, 530 for labels and buttons, and 600 for titles.
  Use `b` and `strong` for emphasis at 530.
- Use tabular numbers through `.num` on amounts, counts, prices, dates, and IDs.
  Keep `--font-mono` for code.
- Write one `<h1>` per page.
  Start-align headings and copy.
- Keep section and card headers to the title alone unless a count or real constraint is required.
  Do not add redundant descriptive subheadings, invented expiry dates, or audit-history captions under every heading.
- Show status only when something is broken, paused, or requires action.
  Do not decorate healthy defaults with "Active", "Online", "Verified", or setup-mode chips in headers, sidebars, or card titles.
- Show real data: a table, a log, or a result.
- Name the action and the object in copy.
  Write "Upload a statement", not "Get started".
- Give every icon button an accessible name with `aria-label`.
  Give every switch and checkbox an accessible name.

## Do not

- Do not write raw colors, gradients, shadows, radii, sizes, or weights outside the tokens.
  In the Tailwind stack, raw palette utilities such as `bg-blue-500` produce no CSS and fail the linter.
- Use gradients only through `var(--sheen*)` or `var(--layer-*)`.
  Use shadows only through `var(--elevation-*)`.
  Use text shadows only through `var(--text-shadow-*)`.
  Never write `elevation-ok`.
- Do not add decorative gradients, glass, blur, glows, or your own shadows.
  Do not use elevation on surfaces that do not own it.
- Do not use icon fonts, icon CDNs, stock illustrations, placeholder images, or emoji.
  Inline the SVG icons you need with `fill="currentColor"` or `stroke="currentColor"`.
- Do not use monospace for decoration.
  Use sans text with tabular numbers for IDs, amounts, and dates.
- Do not put rows of large numbers in cards.
  State key numbers in a sentence or in the table they summarize.
- Do not use colored letter avatars.
  Use a neutral tile with `--tag` and `--ink-muted`, or a real logo or photo.
- Do not number steps by hand with "01", "02 / 03", or "Step 01".
  Use `<ol>` or plain headings.
- Do not use uppercase eyebrows, pills before headings, or colored words inside headings.
  Do not combine uppercase text with letter spacing.
- Do not use radii above 10px.
  Use 12px on dialogs only.
  `rounded-xl` is the 10px token, and `rounded-dialog` is allowed on dialogs only.
- Do not add scroll reveals, pulses, or hover lifts.
  Transition only color, background color, and the switch thumb transform, at 90ms ease-out.
- Do not remove focus outlines.
  Keep the 2px outer ring on buttons, icon buttons, inline selects, switches, and checkboxes.
  Keep the inset 1px ring on text inputs and boxed selects.
- Do not put a status dot inside a tag or pill.
- Do not use decorative `//`, `>>`, or bracketed status tokens (`[ONLINE]`, `[01]`) in copy or headings.
- Do not repeat styling rules or prompt wording inside visible page copy.
- Do not wrap controls with outer borders or shadows in zero-padding `overflow: auto` containers, and keep nested radii concentric (`inner = outer - inset`).
- Do not use hype words, stock calls to action, exclamation marks, or placeholder content.
- Do not restyle kit controls with utility classes or with the `class`/`className` prop.
  That prop is for layout only.

## Before you finish

Run `npm run lint:ui` (or `node anti-slop/anti-slop.mjs check .`) and fix every finding.
Each finding prints the rule ID and the fix.
When Playwright is installed, also run `node anti-slop/anti-slop.mjs check:dom <url-or-file> --mode {{MODE}} --scheme light` and again with `--scheme dark` on each rendered page.
