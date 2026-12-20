# Tabs

Tabs switch between views or panels in one place.
Use them when a page has two or more sibling views and the user works in one at a time.
The root is a `<div>` with `data-component="tabs"`.
The headless libraries supply selection, roving focus, and panel visibility in the framework bindings.

## Anatomy

```html
<div data-component="tabs">
  <div data-slot="list" role="tablist" aria-label="Statement views">
    <button type="button" role="tab" data-slot="tab" aria-selected="true" id="tab-review" aria-controls="panel-review">Needs review</button>
    <button type="button" role="tab" data-slot="tab" aria-selected="false" id="tab-matched" aria-controls="panel-matched">Matched</button>
  </div>
  <div role="tabpanel" id="panel-review" aria-labelledby="tab-review">...</div>
  <div role="tabpanel" id="panel-matched" aria-labelledby="tab-matched" hidden>...</div>
</div>
```

- The `<div>` with `data-component="tabs"` is the root.
  It carries no visual rule of its own.
- `[data-slot="list"]` is the tab list.
  It carries `role="tablist"` and an accessible name from `aria-label`.
  The stylesheet styles it with the segmented control row: `display: inline-flex`, `align-items: center`, and `gap: 2px`.
- Each tab is a `<button type="button" role="tab" data-slot="tab">` with `aria-selected="true"` or `"false"`.
- Each panel carries `role="tabpanel"`, an `id` referenced by its tab's `aria-controls`, and `aria-labelledby` pointing to its tab.
  Hide inactive panels with `hidden`.
  The global `[hidden]` rule hides them.
- The kit adds no panel styles.
  Style panel content with the layout and component primitives.

## Variants

- Tabs have one visual style.
  It shares the selected tint with the segmented control.
- The kit has no underline, pill, or enclosed tab variants.
  The root carries no `data-variant`.

## Sizes

- Each tab uses `min-height: 26px`, `padding: 0 10px`, `border: 0`, `border-radius: var(--radius-md)` (6px), `background: transparent`, `color: var(--ink-muted)`, `font-size: var(--text-base)` (13px), `line-height: var(--leading-base)` (20px), and `font-weight: var(--weight-body)` (440).
- The list uses a 2px gap.
- Tabs have no size attribute.
  The kit defines no other heights.

## States

- Rest: transparent fill and `var(--ink-muted)` text.
- Hover: `color: var(--ink)` and `background-color: var(--overlay-hover)`.
- Selected: a tab with `aria-selected="true"` uses `background-color: var(--accent-selected)`, `color: var(--ink)`, and `font-weight: var(--weight-label)` (530).
  The selected rule comes after the hover rule, so the selected fill stays on hover.
- Focus-visible: the global ring on the tab, `outline: 2px solid var(--focus)` with `outline-offset: 2px`.
- Disabled: not part of the tabs API.
  If you need a disabled tab, use the library's disabled attribute where it supports one.
- Open and closed do not apply.
  Selected state comes from `aria-selected`.
- The kit adds no transition or animation to tabs.

## Keyboard

### Plain HTML

- Each tab is a native button.
  Tab and Shift+Tab move through the buttons in source order unless your script adds roving tabindex.
- Enter and Space activate the focused tab through native button behavior.
- Your script updates `aria-selected` on the tabs, sets `hidden` on inactive panels, and moves focus if you implement roving focus.
- The stylesheet styles selection only.
  It adds no key handling.

### Framework bindings

- The React bindings use Radix UI Tabs, the Vue bindings use Reka UI Tabs, and the Svelte bindings use Bits UI Tabs.
- The headless library implements the WAI-ARIA tabs pattern.
- The tab list has one tab stop.
  Left and Right Arrow move focus to the previous or next tab and wrap at the ends, and activate it.
  Home and End move to the first and last tab.
- With `orientation="vertical"`, Up and Down Arrow move between tabs instead of Left and Right.
- Tab moves focus from the active tab into the active panel and then out of the tab set.
- Inactive panels are hidden from view, from the tab order, and from assistive technology.
- `onValueChange` fires when the active tab changes.

## Screen reader

- The list has `role="tablist"` and an accessible name from `aria-label`.
  Pass the `label` prop on `TabsList` in the framework bindings.
- Each tab has `role="tab"`, `aria-selected`, `aria-controls` pointing to its panel, and an `id` that the panel references with `aria-labelledby`.
  The library sets these in the framework bindings.
- Each panel has `role="tabpanel"` and `aria-labelledby` pointing to its tab.
  Inactive panels carry `hidden` or are unmounted by the library.
- The tab label text names the tab.
  Do not rely on color alone to show the selected tab.
  The selected tab also carries `aria-selected="true"` and weight 530.

## Framework bindings

| Component | Props | DOM |
| --- | --- | --- |
| `Tabs` | `value?`, `defaultValue?`, `onValueChange?`, `orientation?: "horizontal" \| "vertical"`, `children` | The library tabs root with `data-component="tabs"`. |
| `TabsList` | `label?: string`, `class`/`className`, `children` | The library tab list with `data-slot="list"`; `label` becomes `aria-label`. |
| `TabsTrigger` | `value: string`, `class`/`className`, `children` | The library tab with `data-slot="tab"`. |
| `TabsContent` | `value: string`, `class`/`className`, `children` | The library tab panel. |

- The library supplies `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby`, `aria-orientation`, and the hidden state of inactive panels.
- The bindings add `data-component="tabs"` on the root, `data-slot="list"` on the list, and `data-slot="tab"` on each tab so the shared styles apply.
- Controlled and uncontrolled use both work through `value`, `defaultValue`, and `onValueChange`.
- The components render without browser globals during server rendering.
- `class` in Vue and Svelte, and `className` in React, are for layout only.

## When to use

- Use tabs for sibling views of the same object, such as "Needs review" and "Matched" on a statement.
- Use a segmented control for a filter that changes one list, and a nav list for page navigation.
- Keep tab labels short, one or two words each, and order them in the order people work.
- Do not use tabs as buttons for actions.
  Use buttons.
- Do not use a colored underline or a colored stripe for the selected tab.
  The selected fill is `var(--accent-selected)` with `var(--ink)` text.
- Do not mix tabs with a segmented control on the same row.
