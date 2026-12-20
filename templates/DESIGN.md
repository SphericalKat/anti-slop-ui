# anti-slop-ui design rules

This document states the rules for interfaces built with anti-slop-ui.
Read it before you add a page, a component, or a token.
Every stylesheet and example uses the roles defined in `tokens.css`.
The kit adapts control styles and token values from OpenCode. See `THIRD_PARTY.md` for attribution.

## Principles

- Build hierarchy with gray level and weight. Use size almost never.
- Use one neutral ramp. `--bg` is the accent-tinted window, `--surface` is the sheet, `--surface-subtle` holds groups, `--well` holds flat wells, and `--tag` holds neutral tags and tiles.
- Use one row pattern. Put a title and one-line description on the left and the control on the right. Place rows in a tinted group with 0.5px `--rule` dividers that stop at the group padding.
- Keep controls quiet. An inline select is text and a chevron. A secondary button is a raised neutral fill. A search field is a flat well. A selected item uses `--accent-selected`, never a colored stripe.
- Make color carry meaning. Use accent only on primary buttons, checked switches and checkboxes, selected tints, links, and focus. Use status colors only for status. Use neutral tiles with `--tag` and `--ink-muted` for vendor and project letters, never colored avatars.
- Show real product content. Use tables, logs, and results in place of illustrations and decorative cards.
- Write concrete copy. Name the action and the object, and state the result.

## Modes

Set one mode on the root `<html>` element with `data-ui-mode`.
Set the color scheme on the same element with `data-color-scheme="light"` or `data-color-scheme="dark"`.
Set the accent with `data-accent="teal"`, `"green"`, `"plum"`, `"vermilion"`, or `"graphite"`.
Load `tokens.css` and `primitives.css` in both modes.
Load `app.css` in app mode and `landing.css` in landing mode.
Load `select.js` with `defer` on every page that has a select.

```html
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
<head>
  <link rel="stylesheet" href="anti-slop/tokens.css">
  <link rel="stylesheet" href="anti-slop/primitives.css">
  <link rel="stylesheet" href="anti-slop/app.css">
  <script src="anti-slop/select.js" defer></script>
</head>
```

### App mode

Use app mode (`data-ui-mode="app"`) for consoles, dashboards, settings, and screens where people work with dense data.
Load `app.css`.
The shell uses a `--sidebar` column and a `--surface` sheet with `--radius-xl` and `--elevation-edge`.
A sticky 48px top bar holds the breadcrumb and page controls.
Page content sits at `--content-max` (720px).
The page head holds an `h1` at 15/22 weight 600, a muted description, and actions on the right.
`h2` and `h3` stay at 13/20 weight 530 so groups read as labels, not banners.
Settings use a 200px navigation column and a 640px content column.
At 720px the sidebar stacks above the sheet and the sheet corners become square.

### Landing mode

Use landing mode (`data-ui-mode="landing"`) for public editorial pages, product explainers, pricing pages, and documentation entry points.
Load `landing.css`.
The page sits on `--surface` inside a frame with `--page-max` (1120px).
All copy is start-aligned.
The 56px masthead holds a text wordmark at `--weight-title`, muted navigation links, and one small primary action.
The hero holds an `h1` at `--text-xl` / `--leading-xl` weight 600 with zero letter spacing, a one or two sentence `.lede` at 15/22 muted, a primary and secondary action, and a real product surface rendered with the kit primitives.
A landing `<main>` holds one to five `<section data-section>` bands.
Bands use `--space-8` padding and 0.5px `--rule` hairlines, and the first band has no top rule.
Section headings `h2` use `--text-lg` / `--leading-lg`.
Present features as title and sentence rows, pricing as hairline rows or columns, and questions as a description list.
Use a 12px muted footer.
Do not use colored bands.
Landing mode reserves accent for the primary button and links. Shared controls keep their own focus and selected states.

## Tokens

Only `tokens.css` may contain raw color values, literal gradient functions, and shadow values.
Every other file calls `var(--token)`.
Do not add colors, radii, spacing steps, type sizes, weights, or heights outside `tokens.css`.
Both color schemes define the same roles, so components never branch on the scheme.
`tokens.css` declares the `@font-face` rules for the files in `fonts/`. Keep the `fonts/` folder next to the stylesheet.

### Surface roles

| Token | Use it for |
| --- | --- |
| `--bg` | The window behind the app shell or landing page. Accent blocks tint it 4% in light and 7% in dark. |
| `--surface` | The main sheet and flat surfaces: the app sheet, tables, dialogs, toasts, inputs, selects, and the landing page. |
| `--surface-menu` | Menu and picker surfaces. |
| `--surface-subtle` | Tinted groups that hold rows. |
| `--well` | Flat wells such as search fields, the file dropper, and quiet inset areas. |
| `--tag` | Neutral tags and neutral letter tiles. |
| `--control-fill` | The fill of raised neutral buttons and icon buttons. It is white in light and translucent white in dark. |

### Text roles

| Token | Use it for |
| --- | --- |
| `--ink` | Primary text, headings, values, active tabs, and neutral icons. |
| `--ink-muted` | Descriptions, hints, navigation links, table headers, tag text, and muted icons. |
| `--ink-faint` | The quietest text: placeholders, group labels, chevrons, timestamps, and search icons. It still meets 4.5:1 on every surface. Do not use it for long copy. |
| `--icon-base` | Neutral icons in menu indicators and pressed muted icon buttons. |
| `--icon-muted` | Quiet icons such as select chevrons and muted icon buttons. |
| `--checkbox-icon` | Check and minus icons inside checkbox controls. |

### Line roles

| Token | Use it for |
| --- | --- |
| `--rule` | Hairline dividers: row rules, table lines, dialog header and footer rules, the dashed dropper edge, and landing section rules. |

### Accent roles

| Token | Use it for |
| --- | --- |
| `--accent` | The solid fill of primary buttons, checked switches, and checked checkboxes. |
| `--accent-ring` | The edge ring inside the primary button elevation. |
| `--accent-contrast` | Text and icons on a solid accent fill, such as the primary button label. It is white in both schemes. |
| `--accent-text` | Links and accent-colored text. It meets 4.5:1 on every surface. |
| `--accent-selected` | The translucent fill of a selected navigation item, active tab, or active segment. |
| `--focus` | Focus rings. It meets 3:1 on every surface. |

Do not use `--accent` as text on a surface. Use `--accent-text` for links and accent text.
Do not use accent for decoration, charts, or status.

### Status roles

| Token | Use it for |
| --- | --- |
| `--state-info-bg` | The fill of info tags and dots. |
| `--state-info-fg` | Text and dots on the info fill. |
| `--state-success-bg` | The fill of success tags and dots. |
| `--state-success-fg` | Text and dots on the success fill. |
| `--state-warning-bg` | The fill of warning tags and dots. |
| `--state-warning-fg` | Text and dots on the warning fill. |
| `--state-danger-bg` | The fill of danger tags and dots. |
| `--state-danger-fg` | Danger text, danger button labels, invalid outlines, and error messages. |

Status foregrounds meet 4.5:1 on the page surfaces and on their own fills.
Always pair a status color with text or a label.
Never signal pass, warning, failure, or info with color alone.
Do not put a status dot inside a tag.

### Elevation roles

| Token | Use it for |
| --- | --- |
| `--elevation-edge` | Groups, table wrappers, and the app sheet. |
| `--elevation-control` | Secondary and danger buttons, and secondary icon buttons. |
| `--elevation-input` | Inputs, textareas, and boxed selects. |
| `--elevation-input-hover` | The hover state of inputs and boxed selects. |
| `--elevation-floating` | Menus, popovers, and picker panels. |
| `--elevation-primary` | The primary button. |
| `--elevation-elements` | The switch thumb. |
| `--elevation-checkbox` | The checkbox control edge. |
| `--elevation-checkbox-hover` | The unchecked checkbox hover state. |
| `--elevation-checkbox-checked-hover` | The checked checkbox hover state. |
| `--elevation-switch-off` | The switch track when it is off. |
| `--elevation-switch-on` | The switch track when it is on. |
| `--elevation-overlay` | Dialogs and toasts only. |
| `--text-shadow-primary` | The primary button label only. |

The components set their own elevation.
Do not apply elevation tokens to arbitrary containers.
A plain card, input, or table row does not get a shadow.
Outside `tokens.css`, write `box-shadow` only as `none` or a comma list of `var(--elevation-*)`.
Write `text-shadow` only as `none` or `var(--text-shadow-*)`.
There is no `elevation-ok` comment exception.

### Gradient layers

| Token | Use it for |
| --- | --- |
| `--sheen` | The top sheen on the primary button. |
| `--layer-hover` | The hover overlay on raised neutral buttons and secondary icon buttons. |
| `--layer-pressed` | The pressed overlay on buttons. |
| `--layer-neutral` | The neutral control fill layer on raised buttons and icon buttons. |
| `--layer-primary-hover` | The hover overlay on the primary button. |
| `--layer-primary-pressed` | The pressed overlay on the primary button. |
| `--sheen-switch-off` | The switch track sheen when it is off. |
| `--sheen-switch-on` | The switch track sheen when it is on. |
| `--sheen-thumb` | The switch thumb sheen. |

These tokens hold the only gradient values in the kit.
They are colorless and stack over token fills.
Outside `tokens.css`, use gradients only through `var(--sheen*)` or `var(--layer-*)`.
Never write a gradient function in another file.
Tailwind gradient utilities stay banned.

### Overlay and motion roles

| Token | Use it for |
| --- | --- |
| `--overlay-hover` | A translucent hover layer over a fill, such as ghost buttons, icon buttons, table rows, and navigation links. |
| `--overlay-pressed` | A translucent pressed layer over a fill. |
| `--overlay-contrast-hover` | A hover layer over a checked accent fill. |
| `--overlay-primary-hover` | The raw hover overlay color for primary buttons. `--layer-primary-hover` wraps it as a gradient layer. |
| `--overlay-primary-pressed` | The raw pressed overlay color for primary buttons. `--layer-primary-pressed` wraps it as a gradient layer. |
| `--scrim` | The dialog backdrop only. |
| `--duration-fast` | State feedback duration, set to 90ms. |
| `--ease-out` | State feedback easing. |

Transition color, background color, and the switch thumb transform with `var(--duration-fast) var(--ease-out)`.
Do not add keyframes.
Do not animate transforms outside the switch thumb.
Do not animate sizes or positions in your own styles.

### Switch internals

The switch primitive sets `--switch-track`, `--switch-thumb`, and `--switch-thumb-on` for you.
Use the switch markup instead of applying these tokens by hand.

### Layout roles

| Token | Use it for |
| --- | --- |
| `--measure` | The maximum width of prose paragraphs, lists, and answers, set to 68ch. |
| `--content-max` | The maximum width of app page content, set to 720px. |
| `--page-max` | The maximum width of the landing frame, set to 1120px. |
| `--sidebar` | The width of the app sidebar column, set to 264px. |

### Accents

Set `data-accent` on `<html>`.
The choices are teal, green, plum, vermilion, and graphite.
Teal is the default when you omit the attribute, in both schemes.
Each accent sets `--bg`, `--accent`, `--accent-ring`, `--accent-text`, `--accent-selected`, and `--focus` for light and dark.
Switching `data-color-scheme` or `data-accent` at runtime updates the tokens without a reload.

```html
<html lang="en" data-ui-mode="app" data-color-scheme="dark" data-accent="vermilion">
```

Graphite is a neutral emphasis option. It uses the same roles as every other accent.
Do not assume an accent is blue, and do not hardcode a hue to match one accent.

## Geometry

Use a radius token for every rounded corner.
Never write a literal radius above 10px.
Use `--radius-dialog` only in a selector that contains `dialog`.

| Token | Value | Use it for |
| --- | --- | --- |
| `--radius-0` | 0 | A square corner when you must state zero. |
| `--radius-xs` | 2px | The switch thumb and the smallest inset pieces. |
| `--radius-sm` | 4px | Small buttons, tags, inline selects, switch tracks, checkboxes, menu items, and small inset pieces. |
| `--radius-md` | 6px | Default buttons, icon buttons, inputs, selects, segmented controls, tabs, navigation rows, the dropper, and menus. |
| `--radius-lg` | 8px | Groups, table wrappers, and toasts. |
| `--radius-xl` | 10px | The app sheet and large picker panels. |
| `--radius-dialog` | 12px | Native dialogs only. |

Buttons, inputs, and boxed selects use three control heights.

| Token | Value | Use it for |
| --- | --- | --- |
| `--control-sm` | 24px | Small buttons (`data-size="sm"`), small inputs and textareas, and inline selects. |
| `--control-md` | 28px | Default buttons, inputs, textareas, and boxed selects. |
| `--control-lg` | 32px | Large buttons (`data-size="lg"`), and large inputs and textareas. |

Button inline padding is 9px at `sm`, 11px at `md`, and 15px at `lg`.
Icon buttons use their own sizes: 20px at `sm`, 24px by default, and 28px at `lg`.
Search fields are 32px high and table rows are 36px high.

Spacing follows a 4px grid.

| Token | Value | Use it for |
| --- | --- | --- |
| `--space-1` | 4px | Tight gaps and small offsets. |
| `--space-2` | 8px | Inline gaps, field gaps, dialog footer gaps, and app outer padding. |
| `--space-3` | 12px | Control padding, row block padding, and toast padding. |
| `--space-4` | 16px | Group inline padding, row gaps, dialog padding, dropper padding, and page inline padding. |
| `--space-5` | 24px | Dialog body padding, app page margins, and large layout gaps. |
| `--space-6` | 32px | Section gaps and narrow-screen band padding. |
| `--space-7` | 48px | The top bar height and large gaps. |
| `--space-8` | 64px | Page bottom margins, landing band padding, and the largest gaps. |

## Type

Use `--font-sans` for all interface and body text.
It loads IBM Plex Sans Variable from the kit fonts with system fallbacks.
Use `--font-mono` for code only.
It loads IBM Plex Mono from the kit fonts with monospace fallbacks.
`code`, `pre`, `kbd`, and `samp` use `--font-mono` automatically.

| Text token | Leading token | Size / line | Use it for |
| --- | --- | --- | --- |
| `--text-sm` | `--leading-sm` | 12 / 18 | Tags, hints, errors, group labels, sidebar meta, footer text, and dropper hints. |
| `--text-base` | `--leading-base` | 13 / 20 | Default body text, buttons, inputs, tables, navigation, menu options, and row copy. |
| `--text-md` | `--leading-md` | 15 / 22 | App page titles, landing ledes, landing feature headings, and plan names. |
| `--text-lg` | `--leading-lg` | 20 / 28 | Landing section headings and plan prices. |
| `--text-xl` | `--leading-xl` | 32 / 40 | The landing hero `h1` only. |

The controls ported from OpenCode keep a 16px single-line leading at 13px inside the control.
Their font size stays on the scale.
Do not use another font size in app or landing mode.
The rendered gate checks every visible text element against the mode scale.

Weights are closed to three values.
Do not use `bold`, `bolder`, or any numeric weight outside this set.

| Token | Value | Use it for |
| --- | --- | --- |
| `--weight-body` | 440 | Body copy, table data, inputs, menu options, and row descriptions. |
| `--weight-label` | 530 | Buttons, field labels, active tabs and segments, table headers, group labels, inline selects, drop titles, and `b` or `strong` emphasis. |
| `--weight-title` | 600 | Page titles, landing headings, the wordmark, and plan names and prices. |

Set numbers, prices, dates, and IDs in tabular lining figures.
Use the `.num` class, a `<time>` element, or a `<data>` element.
Right-align numeric table columns with `.num`.
Use sans text with `.num` for invoice IDs, account numbers, and dates.
Monospace is for code. Do not use it to decorate IDs or amounts.

Body text uses normal tracking.
Controls use `--tracking-control` (-0.04px).
Do not add letter spacing to headings, labels, or uppercase text.

## Components

Components are addressed by data attributes, not utility classes.
Keep these roles separate so markup stays portable across modes and color schemes.

- `data-component` names the root: `button`, `icon-button`, `input`, `textarea`, `select`, `field`, `switch`, `checkbox`, `segmented`, `tabs`, `group`, `row`, `nav-list`, `search`, `tag`, `status-dot`, `menu`, `menu-item`, `menu-group-label`, `popover`, `dialog`, or `toast`.
- `data-slot` names a part inside a component: field `label`, `hint`, or `error`; tabs `list` or `tab`; switch `input`, `control`, or `thumb`; checkbox `control` or `indicator`; dialog `header`, `body`, or `footer`.
- `data-variant` selects a visual variant: button `primary`, `secondary`, `ghost`, or `danger`; icon button `secondary`, `muted`, or `ghost`; tag or status dot `info`, `success`, `warning`, or `danger`.
- `data-size` selects a size: `sm`, `md`, or `lg` on buttons, icon buttons, inputs, and textareas; `compact` on groups.
- `data-appearance` selects the select shape: omit it for a boxed select, or set `inline` for a settings row.
- `data-state` marks a runtime condition: `hover`, `pressed`, or `disabled` on buttons and icon buttons; `invalid` on a field; `dragover` on the dropper.

Use native pseudo-classes for live interaction, and use `data-state` when you need to show a state without a pointer, such as in a gallery.
Use native ARIA attributes for selection and availability.
Segmented controls use `aria-pressed="true"` for the active button.
Tabs use `aria-selected="true"` for the active tab.
Navigation uses `aria-current="page"` for the current page.
Disabled controls use `disabled` or `aria-disabled="true"`.
Invalid controls use `aria-invalid="true"` and pair it with an error message.
Menu options use `aria-selected="true"` for the chosen option.

The stylesheets also accept short class aliases such as `.group`, `.row`, `.compact`, `.nav`, `.search`, `.tag`, `.dot`, `.seg`, `.pop`, and `.opt`.
Use the data attributes for your own markup.

### Button

```html
<button type="button" data-component="button" data-variant="primary">Approve 212</button>
<button type="button" data-component="button" data-variant="secondary">Export</button>
<button type="button" data-component="button" data-variant="ghost">Vendor: Any</button>
<button type="button" data-component="button" data-variant="danger">Clear names</button>
```

Use the button primitive for every action.
The variants are `primary`, `secondary`, `ghost`, and `danger`. A button without `data-variant` uses the secondary style.
Sizes are `sm` at 24px high with 9px inline padding and radius 4px, `md` at 28px high with 11px inline padding and radius 6px, and `lg` at 32px high with 15px inline padding.
All buttons use 13px text at weight 530, tabular figures, and -0.04px tracking.
The primary button uses `--accent`, `--sheen`, `--accent-contrast`, `--text-shadow-primary`, and `--elevation-primary`.
Secondary and danger buttons use `--control-fill` and `--elevation-control`. Danger buttons use `--state-danger-fg` for the label.
Ghost buttons are transparent and use `--overlay-hover` on hover.
Disabled buttons use opacity 0.5. Primary buttons use opacity 0.4.
Add an inline SVG icon at 13px when the label needs one.
Use `data-state="hover"`, `data-state="pressed"`, or `data-state="disabled"` to display those states without interaction.
Show at most two primary buttons in one view.

### Icon button

```html
<button type="button" data-component="icon-button" aria-label="More options">
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="4" cy="8" r="1.1"/><circle cx="8" cy="8" r="1.1"/><circle cx="12" cy="8" r="1.1"/>
  </svg>
</button>
```

Use icon buttons for row actions and compact controls.
Always give an icon button an accessible name with `aria-label`.
Sizes are 24px by default, 20px at `sm` with radius 4px, and 28px at `lg`.
The default icon button is transparent with an `--ink` icon.
`secondary` uses `--control-fill` and `--elevation-control`.
`ghost` and `muted` use `--ink-muted`.
Hover uses `--overlay-hover` or `--layer-hover`, and pressed uses `--overlay-pressed`.
Inline SVG icons render at 15px inside an icon button.
Do not use an icon button for the main action of a page.

### Input and textarea

```html
<input data-component="input" type="search" placeholder="Search invoices" aria-label="Search invoices">

<textarea data-component="textarea" rows="4" aria-label="Review note"></textarea>
```

Use `data-component="input"` on native inputs and `data-component="textarea"` on native textareas.
Both use `--surface`, `--elevation-input`, radius 6px, and 13px text at `--weight-body`.
The default height is 28px.
Add `data-size="sm"` for 24px or `data-size="lg"` for 32px.
A textarea starts at twice the default height and grows with its rows. It resizes vertically.
Placeholders use `--ink-faint`.
Hover uses `--elevation-input-hover`.
Focus draws an inset 1px ring in `--focus` and removes the resting shadow.
Set `aria-invalid="true"` to use `--state-danger-fg` for the ring.
Disabled inputs use opacity 0.5.
Do not add your own border, radius, or shadow to an input.

### Field

```html
<div data-component="field" data-state="invalid">
  <label data-slot="label" for="tolerance">Amount tolerance</label>
  <input data-component="input" id="tolerance" value="-5" aria-invalid="true" aria-describedby="tolerance-hint tolerance-error">
  <p data-slot="hint" id="tolerance-hint">Largest difference allowed between a bank line and an invoice amount.</p>
  <p data-slot="error" id="tolerance-error">Enter zero or a positive amount.</p>
</div>
```

Use a field to group a label, a control, a hint, and an error.
`data-slot="label"` uses `--ink` at weight 530.
`data-slot="hint"` uses 12/18 `--ink-muted`.
`data-slot="error"` uses 12/18 `--state-danger-fg`.
For an invalid field, set `data-state="invalid"` on the field and `aria-invalid="true"` on the control.
Connect hints and errors with `aria-describedby`.
Use one hint or error line per field.

### Select and `select.js`

```html
<div data-component="field">
  <label data-slot="label" for="scheme">Color scheme</label>
  <select data-component="select" id="scheme" data-appearance="inline" aria-label="Color scheme">
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
</div>
```

Author a native `<select>` with `data-component="select"` and native `<option>` children.
The default boxed select is 28px high and uses `--surface`, `--elevation-input`, and radius 6px.
Add `data-appearance="inline"` for a settings row. The inline select is 24px high and shows its text and a chevron, with a transparent resting fill.
Set `aria-label` on the select. The script copies it to the button trigger.
Use `disabled` for a disabled select. Use `aria-invalid="true"` for the danger outline, including when the select sits in an invalid field.
Without JavaScript the native select works and keeps these styles.
A boxed select draws an inset 1px focus ring. With the script, an inline select draws a 2px outer focus ring.

`select.js` progressively enhances every `<select data-component="select">`.
Load it once with `defer` in the page head, or place it before the closing `</body>` tag.
It turns each native select into a button trigger and a `role="listbox"` popover.
It keeps the native select value in sync, so forms and `change` events still work.
It supports the mouse, Arrow keys, Home, End, Enter, Space, Escape, typeahead, and click outside.
It sets `aria-expanded`, `aria-controls`, `aria-selected`, and `aria-activedescendant` for the active option.
Do not hand-write the enhanced `select-v2` nodes or the listbox popover. The script owns them.
Use `data-component="menu"` for other pickers.

### Switch

```html
<label data-component="switch">
  <input type="checkbox" role="switch">
  <span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>
  <span>Approve exact matches</span>
</label>
```

Use a `label` with `data-component="switch"` and a native checkbox with `role="switch"`.
The input stays in the document and remains focusable. CSS hides it with the clip technique.
The switch works without JavaScript because CSS reads `:checked`.
The track is 24 by 16px with radius 4px. The thumb is 12px square with radius 2px and travels 8px.
On hover the thumb widens to 13px with radius 3px, as in OpenCode.
The off track uses `--switch-track` and `--sheen-switch-off`. The on track uses `--accent` and `--sheen-switch-on`.
The thumb uses `--switch-thumb` or `--switch-thumb-on`, `--sheen-thumb`, and `--elevation-elements`.
Focus draws a 2px outer ring in `--focus` around the control when the input has focus.
A disabled input lowers the switch opacity to 0.5.
Do not build a switch from a button. Use the native checkbox.

### Checkbox

```html
<label data-component="checkbox">
  <input type="checkbox">
  <span data-slot="checkbox-control">
    <span data-slot="checkbox-indicator" aria-hidden="true">✓</span>
  </span>
  <span>Match exact amounts</span>
</label>
```

Use a native checkbox inside a `label` with `data-component="checkbox"`.
Place the hidden input first, then `data-slot="checkbox-control"` with `data-slot="checkbox-indicator"` inside it, then the label text.
The input stays focusable. CSS hides it with the clip technique.
The control is 16px square with radius 4px.
The checked state uses `--accent` for the control fill and shows the indicator.
Focus draws a 2px outer ring in `--focus` around the control.
A disabled checkbox lowers the opacity to 0.5.
The checked state works without JavaScript because CSS reads `:checked`.

### Segmented control and tabs

```html
<div data-component="segmented" role="group" aria-label="Show">
  <button type="button" aria-pressed="true">Open</button>
  <button type="button" aria-pressed="false">Matched</button>
  <button type="button" aria-pressed="false">All</button>
</div>

<div data-component="tabs">
  <div data-slot="list" role="tablist" aria-label="Statement views">
    <button type="button" role="tab" data-slot="tab" aria-selected="true">Needs review</button>
    <button type="button" role="tab" data-slot="tab" aria-selected="false">Matched</button>
  </div>
</div>
```

Use a segmented control for a filter and tabs for switching views.
Both share one style: items sit in a row with a 2px gap and 26px minimum height.
The active item uses `--accent-selected` with `--ink` text and weight 530.
Inactive items use `--ink-muted`. Hover uses `--overlay-hover` and `--ink`.
The stylesheet styles selection only.
Your script updates `aria-pressed` for segmented controls and `aria-selected` for tabs, and shows the matching panel.

### Group and row

```html
<div data-component="group">
  <div data-component="row">
    <div class="what">
      <b>Approve exact matches</b>
      <span>Skip review when amount, date, and vendor name all match.</span>
    </div>
    <label data-component="switch">
      <input type="checkbox" role="switch" aria-label="Approve exact matches">
      <span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>
    </label>
  </div>
  <div data-component="row">
    <div class="what">
      <b>Learn vendor names</b>
      <span>Remember bank names you confirm, such as HARBOR PPR for Harbor Paper Co.</span>
    </div>
    <label data-component="switch">
      <input type="checkbox" role="switch" aria-label="Learn vendor names">
      <span data-slot="switch-control"><span data-slot="switch-thumb"></span></span>
    </label>
  </div>
</div>
```

Use a group to hold settings rows or list rows.
A group uses `--surface-subtle`, radius 8px, `--elevation-edge`, and 16px inline padding.
A row is a flex line with a 16px gap, 12px block padding, and a 64px minimum height.
Place the title and description in `.what` on the left and the control on the right.
`.what b` and `.what strong` render as a block at weight 530. `.what span` uses `--ink-muted`.
Adjacent rows receive a 0.5px `--rule` divider that stops at the group padding.
For dense lists, add `data-size="compact"` to the group. Compact rows have a 44px minimum height and 8px block padding.
The `.group` and `.row` classes are aliases. A `.compact` class on the group also selects compact rows.
Do not place a separate card around each row.

### Navigation list

```html
<nav data-component="nav-list" aria-label="Settings">
  <a href="/statements" aria-current="page">Statements</a>
  <a href="/vendors">Vendors</a>
  <a href="/settings">Settings</a>
</nav>
```

Use a navigation list for sidebar and settings links.
Links use `--ink-muted`, a 30px minimum height, radius 6px, 8px inline padding, and a 10px gap for icons.
Hover uses `--overlay-hover`.
The current page uses `aria-current="page"` and receives an `--accent-selected` fill with `--ink` text.
Inline SVG icons render at 15px in the app navigation.
Do not mark a link with a colored bar.

### Search

```html
<label class="search">
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
    <circle cx="7" cy="7" r="4"/><path d="M10 10l3.5 3.5"/>
  </svg>
  <input type="search" placeholder="Search vendors" aria-label="Search vendors">
</label>
```

Use a search well for filters and pickers.
The `.search` class or `data-component="search"` draws a flat `--well` field at 32px high with radius 6px and an 8px gap.
The input is transparent with no border, outline, or shadow.
Use `--ink-faint` for the icon and placeholder, and `--ink` for typed text.
Give the input an accessible name with `aria-label` or a separate label.
Do not add a raised shadow to a search well.

### Tag

```html
<span data-component="tag">Auto-pay</span>
<span data-component="tag" data-variant="warning">Name varies</span>
<span data-component="tag" data-variant="danger">Unmatched</span>
```

Use tags for short labels and statuses.
The neutral tag is the default. It uses `--tag` with `--ink-muted` text.
The `info`, `success`, `warning`, and `danger` variants use the matching `--state-*-bg` fill and `--state-*-fg` text.
Tags use 12/18 text, radius 4px, and 5px inline padding.
Keep each tag to one short label.
Do not put a dot inside a tag. The text states the status.

### Status dot

```html
<span data-component="status-dot" data-variant="success" aria-hidden="true"></span>
<span>Connected</span>
```

Use a 6px status dot beside text that states the status.
Variants `info`, `success`, `warning`, and `danger` set the dot fill from the matching `--state-*-fg`.
A dot without a variant uses `--ink-faint`.
Hide the dot from assistive technology with `aria-hidden="true"` because the adjacent text carries the meaning.
Never use a dot alone.
Do not use a colored dot as decoration.

### Menu and picker

```html
<div data-component="menu" role="listbox" aria-label="Vendor">
  <div data-component="menu-group-label">Recent</div>
  <button type="button" data-component="menu-item" role="option" aria-selected="true">Northwind Freight</button>
  <button type="button" data-component="menu-item" role="option" aria-selected="false">Harbor Paper Co.</button>
  <div data-component="menu-group-label">All vendors</div>
  <button type="button" data-component="menu-item" role="option" aria-selected="false">Alder Street Storage</button>
</div>
```

Use a menu for a list of options and a popover for a panel that holds a search well and menu items.
A legacy menu or popover uses `--surface`, radius 6px, 2px padding, and `--elevation-floating`.
Enhanced menu content uses `--surface-menu` with the same radius and elevation.
Options have a 28px minimum height, radius 4px, and 12px inline padding.
Hover and the selected option use `--overlay-hover`.
CSS adds a checkmark to the selected option.
Group labels use 12/18 `--ink-faint` at weight 530.
The select script builds its own listbox. Use these primitives for other pickers, such as a vendor filter.
The app shell also provides `.pop` for a fixed picker panel with a search well and footer.

### Dialog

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

Use a native `<dialog>` with `data-component="dialog"`.
Leave it closed in the markup. Call `showModal()` from your script to open it, and `close()` to dismiss it.
The dialog uses `--surface`, `--radius-dialog` (12px), `--elevation-overlay`, and a `--scrim` backdrop.
The `header`, `body`, and `footer` slots use 16px by 24px padding.
The header and footer carry 0.5px `--rule` rules.
Give the dialog an accessible name with `aria-labelledby` or `aria-label`.
Do not use the dialog radius on another component.

### Toast

```html
<div data-component="toast" role="status">
  <span data-component="status-dot" data-variant="success" aria-hidden="true"></span>
  <span>Approved 212 matches.</span>
</div>
```

Use a toast for a short result message.
Use `role="status"` so assistive technology announces the message.
The toast uses `--surface`, radius 8px, `--elevation-overlay`, and 12px by 16px padding.
Show status with the dot beside text, or with status-colored text.
Keep the toast surface neutral. Do not fill the whole toast with a status color.
Do not rely on the dot alone.

### Table

```html
<div class="tw">
  <table class="tbl">
    <caption>Lines that need review</caption>
    <thead>
      <tr>
        <th scope="col">Invoice</th>
        <th scope="col">Vendor</th>
        <th scope="col">Date</th>
        <th scope="col" class="num">Amount</th>
        <th scope="col">Actions</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="num">INV-20475</td>
        <td>Northwind Freight</td>
        <td class="num">30 Mar</td>
        <td class="num">$2,940.00</td>
        <td class="row-actions">
          <button type="button" data-component="icon-button" aria-label="Open INV-20475">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M6 4l4 4-4 4"/></svg>
          </button>
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3">Open amount</td>
        <td class="num">$8,481.23</td>
        <td></td>
      </tr>
    </tfoot>
  </table>
</div>
```

Wrap `<table class="tbl">` in `<div class="tw">`.
The wrapper carries `--surface`, radius 8px, `--elevation-edge`, and horizontal scroll.
Every table has a `<caption>` and every column header uses `<th scope="col">`.
Rows are 36px high with 0.5px `--rule` lines and 8px inline cell padding.
Body rows show `--overlay-hover` on hover.
Use `.num` on amounts, counts, dates, and IDs. The table right-aligns `th.num` and `td.num`.
Use sans tabular numbers for IDs. Do not use monospace in a table.
Put row actions in `td.row-actions`. They stay hidden until the row is hovered or has focus within it.
Use `tfoot td` for a totals row with a single rule and weight 530.
Do not add zebra stripes, vertical rules, or per-cell backgrounds.

### Dropper

```html
<label class="drop">
  <input type="file" accept=".csv,text/csv">
  <span class="drop-title">Drop a CSV statement here</span>
  <span class="drop-hint">or choose a file from your computer.</span>
  <span class="drop-error" role="alert" hidden>Use a CSV file with a date and amount column.</span>
</label>
```

Use a `<label class="drop">` that wraps a native `<input type="file">`.
Keep the input in the document and hide it with the clip technique. Never use `display: none`, because the input must stay focusable.
The dropper is a quiet `--well` with a dashed `--rule` edge, radius 6px, and 16px padding.
Hover and `data-state="dragover"` use `--overlay-hover`.
`.drop:focus-within` draws a 2px outer ring in `--focus`.
Use `.drop-title` for the action, `.drop-hint` for 12/18 muted help, and `.drop-error` for 12/18 danger text.
Set `data-state="dragover"` while files drag over the dropper.
Show the error text when an import fails. Your script validates files and moves them into the page.

## Page patterns

### App shell

```html
<div class="app">
  <aside class="side">
    <div class="org"><span class="tile">K</span>Kestrel Hardware</div>
    <nav class="nav" data-component="nav-list" aria-label="Workspace">
      <a href="#statements" aria-current="page">Statements</a>
      <a href="#vendors">Vendors</a>
    </nav>
    <div class="label">Recent</div>
    <div class="recent">
      <a class="item" href="#march">
        <span class="t">March statement</span>
        <span class="dot" data-component="status-dot" data-variant="warning" aria-hidden="true"></span>
        <span class="m">Operating account</span>
        <span class="w">2d</span>
      </a>
    </div>
    <nav class="nav foot" aria-label="Settings">
      <a href="#settings">Settings</a>
    </nav>
  </aside>
  <main class="sheet">
    <header class="bar">
      <span>Statements</span><span class="sep">/</span><span class="here">March statement</span>
      <div class="end"><span class="faint num">212 of 218 matched</span></div>
    </header>
    <div class="page">
      <div class="head">
        <div>
          <h1>March statement</h1>
          <p>218 bank lines checked against 231 open invoices. 4 need review and 2 have no invoice.</p>
        </div>
        <div class="end">
          <button type="button" data-component="button" data-variant="secondary">Export</button>
          <button type="button" data-component="button" data-variant="primary">Approve 212</button>
        </div>
      </div>
    </div>
  </main>
</div>
```

`.app` creates the sidebar and sheet grid. `.side` holds the workspace row `.org`, navigation `.nav`, and recent items `.recent`.
`.tile` is the neutral letter tile. Use one or two letters with `--tag` and `--ink-muted`.
`.label` is a quiet 12/18 group label.
`.sheet` holds the sticky `.bar` and the `.page` column.
`.head` holds the title, description, and `.end` actions.
`.fold` labels a group of table rows and holds a chevron, title, and quiet count.
`.totals` holds right-aligned summary figures above a rule.
`.settings` holds the 200px navigation `.snav` and a 640px content column. Mark the current settings link with `aria-current="page"`.
`.pop` holds a fixed picker with `.search`, `.label`, `.opt` options, and a footer.
At 720px the shell stacks into one column and the sheet corners become square.

### Landing sections

```html
<header class="masthead">
  <a class="wordmark" href="/">Tally</a>
  <nav aria-label="Primary">
    <a href="#how">How it works</a>
    <a href="#pricing">Pricing</a>
    <button type="button" data-component="button" data-variant="primary" data-size="sm">Open Tally</button>
  </nav>
</header>
<main>
  <section data-section>
    <h1>Match bank lines to open invoices before the month closes.</h1>
    <p class="lede">Tally checks each bank line against your open invoices and shows the lines that need a person.</p>
    <div class="intro-actions">
      <button type="button" data-component="button" data-variant="primary">Check a statement</button>
      <a data-component="button" data-variant="secondary" href="#how">See how matching works</a>
    </div>
    <div class="intro-sample">...</div>
  </section>
  <section data-section id="how">
    <h2>How matching works</h2>
    <div class="features">
      <div class="feature"><h3>Amount tolerance</h3><p>Lines within your tolerance go to review instead of failing.</p></div>
      <div class="feature"><h3>Date window</h3><p>A payment can land within your window of the invoice due date.</p></div>
    </div>
  </section>
</main>
<footer><p>Tally reconciles bank statements for small businesses.</p></footer>
```

`.masthead` is the 56px header. `.wordmark` uses weight 600.
`.lede` is the 15/22 muted summary. `.intro-actions` holds the primary and secondary actions.
`.intro-sample` holds a real product surface built from the app primitives, such as a table inside `.tw`.
`.features` and `.feature` render title and sentence rows with hairline dividers, not icon cards.
`.faq` styles a `<dl>` of questions and answers with `dt` at weight 530 and muted `dd`.
`.plans` and `.plan` render pricing as hairline rows or columns with `.plan-name`, `.plan-price`, `.plan-cadence`, `.plan-summary`, `.plan-features`, and `.plan-action`.
Use a secondary button for pricing actions. Put at most one primary button across the pricing sheet.
Do not add colored section backgrounds or decorative illustrations.

## Banned patterns

The linter enforces each rule below.
Run `npm run lint:ui` or `node anti-slop/anti-slop.mjs check .` to check source files.
Run `node anti-slop/anti-slop.mjs check:dom <url-or-file>` to check a rendered page in Chromium.
In this repository, run `bun run check examples/ templates/` and `bun run check:dom <url-or-file>`.
Every finding prints the file, line, rule ID, and fix.

| Rule | Gate | What it catches and how to fix it |
| --- | --- | --- |
| `V1-gradients` | Static, DOM | Linear, radial, and conic gradients, gradient text, Tailwind gradient utilities, and SVG gradient, turbulence, or blur filters. Outside `tokens.css`, use only `var(--sheen*)` or `var(--layer-*)`. Inside `tokens.css`, literal gradients belong only in `--sheen*` and `--layer-*` custom properties with white or black alpha stops, `transparent`, or `var(--overlay-*)`. The rendered gate compares computed gradient layers with the probed token layers. |
| `V2-raw-colors` | Static | Hex, `rgb()`, `hsl()`, `oklch()`, named colors, and Tailwind palette classes outside `tokens.css`. Call `var(--token)` instead. |
| `V3-glass-blur` | Static, DOM | `backdrop-filter`, `filter: blur()`, and Tailwind blur utilities. Use a flat surface token. |
| `V4-shadows-glows` | Static, DOM | `box-shadow`, `text-shadow`, `drop-shadow`, and Tailwind shadow utilities outside the token rules. Outside `tokens.css`, `box-shadow` must be `none` or a comma list of `var(--elevation-*)`, and `text-shadow` must be `none` or `var(--text-shadow-*)`. The rendered gate compares computed shadows with probed token values. Use the components that own their elevation. |
| `V5-oversized-radius` | Static, DOM | Radii above 10px, `rounded-xl` and larger, `rounded-full`, and percentages. Use radius tokens. Use `--radius-dialog` (12px) only in a selector that contains `dialog`. |
| `V6-decorative-icons-stock` | Static | Font Awesome, icon CDNs, icon fonts, stock illustrations such as unDraw and Storyset, Unsplash, placeholder image services, and Logoipsum. Inline the SVG icons you need with `currentColor`. |
| `V7-emoji` | Static, DOM | Emoji characters in copy, labels, and CSS `content`. Remove them and state the meaning in words. |
| `V8-headline-slop` | Static | Eyebrow or kicker labels, all-caps labels, pills before a heading, uppercase text with letter spacing, and colored words inside a heading. Write a plain heading. |
| `V11-motion-slop` | Static | Scroll reveal libraries such as AOS, GSAP, and ScrollReveal; `animate-pulse`, `animate-bounce`, and `animate-ping`; and transforms on hover. The checked switch thumb transform passes. Transition only color, background color, and the switch thumb transform. |
| `V12-focus-kill` | Static | `outline: none`, `outline: 0`, or `outline-none` without a visible `:focus-visible` ring in the same file or class list. Keep the kit focus rings. `:focus:not(:focus-visible) { outline: none; }` is allowed. |
| `C1-hype-copy` | Static, DOM | Hype words such as supercharge, revolutionize, unlock, seamless, effortless, AI-powered, next-gen, game-changing, 10x, elevate, and empower. Name what the product does. |
| `C2-stock-frames` | Static, DOM | Stock calls to action such as "Get started", "Learn more", and "Book a demo", and stock phrases such as "look no further", "say goodbye to", and "trusted by thousands". Name the action and the object. |
| `C4-exclamations` | Static, DOM | Exclamation marks in visible copy. Use a period. |
| `C5-placeholders` | Static, DOM | Lorem ipsum, Acme, example.com, John Doe, Jane Doe, and Your Company. Use real sample names and content. |
| `C6-step-numbers` | Static, DOM | Standalone zero-padded counters such as "01", "02 / 03", and "Step 01". Use an `<ol>` or plain headings. |
| `D1-single-h1` | DOM | A page without exactly one visible `<h1>`. Keep one visible page title. |
| `D2-start-aligned` | DOM | Centered headings and paragraphs inside `<main>`. Start-align all copy. |
| `D3-section-bands` | DOM | A landing `<main>` without one to five `<section data-section>` bands. Use one to five bands. |
| `D4-primary-ctas` | DOM | More than two visible primary buttons in one view. Keep at most two. |
| `D5-contrast` | DOM | Visible text below WCAG 2.2 AA contrast: 4.5:1 for normal text, or 3:1 for large text. Use the text and surface roles. |
| `D6-mono-decoration` | DOM | Visible text in a monospace font outside `code`, `pre`, `kbd`, and `samp`. Use `--font-sans` with `.num` for IDs, amounts, and dates. Keep mono for code. |
| `D7-stat-cards` | DOM | A container with at least three visible direct element children where at least three of those children each contain a number-like element at 24px or larger. State key numbers in a sentence or in the table they summarize. |
| `D8-type-scale` | DOM | A computed font size outside the mode scale, a font weight outside 440, 530, and 600, or letter spacing beyond 0.01em except the -0.04px control tracking. Use the type tokens. Text inside `code`, `pre`, `kbd`, and `samp` is excluded from these type checks. |
| `D9-letter-avatars` | DOM | An element up to 48 by 48px with one or two letters and a chromatic background with alpha of at least 0.2 and a channel spread of at least 24. Use a neutral tile with `--tag` and `--ink-muted`, or a real logo or photo. |

The static gate reads markup, stylesheets, and script files for the source rules.
The rendered gate loads the page at 1280 by 900 pixels and reads computed styles for the DOM rules.
`C6-step-numbers` runs in both gates because it reads visible copy.
Raw colors and literal gradients and shadows are allowed only in `tokens.css`.
There is no comment that turns off a rule for one line.

## Attribution

The control styles and token values adapt OpenCode under the MIT License.
The bundled IBM Plex Sans Variable and IBM Plex Mono fonts use the SIL Open Font License 1.1.
See `THIRD_PARTY.md` for the notices and `fonts/OFL.txt` for the font license.
