# UI rules for agents

This project uses anti-slop-ui in {{MODE}} mode.
Read `anti-slop/DESIGN.md` before you build or change UI.

## Do

- Load `anti-slop/tokens.css`, `anti-slop/primitives.css`, then `anti-slop/{{MODE}}.css`.
- Load `anti-slop/select.js` with `defer` on every page that has a select.
- Set `data-ui-mode="{{MODE}}"`, `data-color-scheme="light"` or `"dark"`, and `data-accent="teal"` (or `green`, `plum`, `vermilion`, or `graphite`) on `<html>`.
- Use only semantic roles from `tokens.css`, such as surfaces `--bg`, `--surface`, `--surface-subtle`, `--well`, and `--tag`; text `--ink`, `--ink-muted`, and `--ink-faint`; line `--rule`; accent `--accent`, `--accent-text`, `--accent-selected`, and `--focus`; status `--state-*-bg` and `--state-*-fg`. Read `DESIGN.md` for every role.
- Build from the primitives in `primitives.css`. Use `data-component`, `data-slot`, `data-variant`, `data-size`, and `data-state`, plus `.tw > .tbl`, `.group`, `.row`, `.drop`, `.search`, and `.num`.
- Use native `<select data-component="select">` for choices, with `aria-label` for the accessible name. The script turns it into a listbox trigger and keeps the native value in sync. Without the script, the native select still works.
- Use only these sizes: 12/18, 13/20, and 15/22 in app mode; landing mode also uses 20/28 and 32/40.
- Use only these weights: 440 for body, 530 for labels and buttons, and 600 for titles. Use `b` and `strong` for emphasis at 530.
- Use tabular numbers through `.num` on amounts, counts, prices, dates, and IDs. Keep `--font-mono` for code.
- Write one `<h1>` per page. Start-align headings and copy.
- Show real data: a table, a log, or a result.
- Name the action and the object in copy. Write "Upload a statement", not "Get started".

## Do not

- Do not write raw colors, gradients, shadows, radii, sizes, or weights outside `tokens.css`.
- Use gradients only through `var(--sheen*)` or `var(--layer-*)`. Use shadows only through `var(--elevation-*)`. Use text shadows only through `var(--text-shadow-*)`. Never write `elevation-ok`.
- Do not add decorative gradients, glass, blur, glows, or your own shadows. Do not use elevation on surfaces that do not own it.
- Do not use icon fonts, icon CDNs, stock illustrations, placeholder images, or emoji. Inline the SVG icons you need with `fill="currentColor"` or `stroke="currentColor"`.
- Do not use monospace for decoration. Use sans text with tabular numbers for IDs, amounts, and dates.
- Do not put rows of large numbers in cards. State key numbers in a sentence or in the table they summarize.
- Do not use colored letter avatars. Use a neutral tile with `--tag` and `--ink-muted`, or a real logo or photo.
- Do not number steps by hand with "01", "02 / 03", or "Step 01". Use `<ol>` or plain headings.
- Do not use uppercase eyebrows, pills before headings, or colored words inside headings. Do not combine uppercase text with letter spacing.
- Do not use radii above 10px. Use 12px on dialogs only.
- Do not add scroll reveals, pulses, or hover lifts. Transition only color, background color, and the switch thumb transform, at 90ms ease-out.
- Do not remove focus outlines. Keep the 2px outer ring on buttons, icon buttons, inline selects, switches, and checkboxes. Keep the inset 1px ring on text inputs and boxed selects.
- Do not use hype words, stock calls to action, exclamation marks, or placeholder content.

## Before you finish

Run `npm run lint:ui` (or `node anti-slop/anti-slop.mjs check .`) and fix every finding.
Each finding prints the rule ID and the fix.
When Playwright is installed, also run `node anti-slop/anti-slop.mjs check:dom <url-or-file>` on each rendered page.
