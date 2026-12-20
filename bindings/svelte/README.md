# @anti-slop-ui/svelte

`@anti-slop-ui/svelte` holds the anti-slop-ui Svelte components.
It builds on Bits UI primitives and renders the kit's data attributes, so the shared CSS owns all control styling.
Every component accepts native attributes and a layout-only `class`.

## Install

Install the packages from a checkout of this repository with `file:` paths.
Replace `/path/to/anti-slop-ui` with the path to your checkout.

Add these entries to `package.json`:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css",
    "@anti-slop-ui/svelte": "file:/path/to/anti-slop-ui/bindings/svelte",
    "svelte": "5.62.0"
  },
  "devDependencies": {
    "@sveltejs/vite-plugin-svelte": "7.3.3",
    "vite": "8.4.4"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/path/to/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/svelte` depends on `@anti-slop-ui/css@0.1.0`.

Add the Svelte plugin in `vite.config.ts`.
A local `file:` install links the package files to your checkout, so also tell Vite to use one copy of Svelte:

```ts
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    dedupe: ["svelte"],
  },
});
```

## Load the styles

Import `@anti-slop-ui/svelte/styles.css` once in your app entry.
It loads the kit tokens and primitives.
For the app shell or landing layout, also import `@anti-slop-ui/css/app.css` or `@anti-slop-ui/css/landing.css` after it.

```ts
// src/main.ts
import { mount } from "svelte";
import "@anti-slop-ui/svelte/styles.css";
import "@anti-slop-ui/css/app.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
```

Vite bundles the IBM Plex fonts and rewrites the `@font-face` URLs for you.

## Set the page attributes

Set the mode, color scheme, and accent on `<html>` in `index.html`:

```html
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
```

Use `data-ui-mode="app"` with `app.css`, or `data-ui-mode="landing"` with `landing.css`.
Use `data-color-scheme="light"` or `"dark"`.
Use `data-accent="teal"`, `"green"`, `"plum"`, `"vermilion"`, or `"graphite"`.
The tokens follow these attributes at runtime without a rebuild.

## Actions

```svelte
<script lang="ts">
  import { Button, IconButton, StatusDot, Tag } from "@anti-slop-ui/svelte";
</script>

<Button variant="primary">Approve 212</Button>
<Button variant="secondary">Export</Button>
<Button variant="ghost">Skip line</Button>
<Button variant="danger">Clear names</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button disabled>Unavailable</Button>

<IconButton variant="muted" label="More options">
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <circle cx="4" cy="8" r="1.1" /><circle cx="8" cy="8" r="1.1" /><circle cx="12" cy="8" r="1.1" />
  </svg>
</IconButton>

<Tag>Draft</Tag>
<Tag variant="info">Imported</Tag>
<Tag variant="success">Matched</Tag>
<Tag variant="warning">Name varies</Tag>
<Tag variant="danger">Unmatched</Tag>

<StatusDot variant="success" />
<span>Matched</span>
```

`Button` takes `variant` (`"primary"`, `"secondary"`, `"ghost"`, or `"danger"`; default `"secondary"`) and `size` (`"sm"`, `"md"`, or `"lg"`; default `"md"`).
`IconButton` takes `variant` (`"ghost"`, `"secondary"`, or `"muted"`; default `"ghost"`), `size`, and the required `label`, which becomes `aria-label`.
`Tag` and `StatusDot` take `variant` (`"neutral"`, `"info"`, `"success"`, `"warning"`, or `"danger"`; default `"neutral"`).
`IconButton` renders a native button and accepts `type`, `disabled`, and other button attributes.

## Forms

```svelte
<script lang="ts">
  import {
    Checkbox,
    Field,
    FieldError,
    FieldHint,
    FieldLabel,
    Input,
    Search,
    Segmented,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    Switch,
    Textarea,
  } from "@anti-slop-ui/svelte";

  const views = [
    { value: "open", label: "Open" },
    { value: "matched", label: "Matched" },
    { value: "all", label: "All" },
  ];
  const statuses = [
    { value: "open", label: "Open" },
    { value: "matched", label: "Matched" },
    { value: "archived", label: "Archived" },
  ];
  let view = $state("open");
  let status = $state("open");
</script>

<Field>
  <FieldLabel for="vendor">Vendor name</FieldLabel>
  <Input id="vendor" placeholder="Northwind Freight" />
  <FieldHint>Use the name printed on the invoice.</FieldHint>
</Field>

<Field state="invalid">
  <FieldLabel for="amount">Amount</FieldLabel>
  <Input id="amount" value="-5.00" invalid aria-describedby="amount-error" />
  <FieldError id="amount-error">Enter zero or a positive amount.</FieldError>
</Field>

<Field>
  <FieldLabel for="notes">Notes</FieldLabel>
  <Textarea id="notes" rows={2} placeholder="Add a note for the reviewer" />
</Field>

<Search placeholder="Search vendors" aria-label="Search vendors" />

<Segmented options={views} label="Invoice view" value={view} onValueChange={(next) => (view = next)} />

<Select value={status} onValueChange={(next) => (status = next)} items={statuses}>
  <SelectTrigger aria-label="Invoice status" />
  <SelectContent>
    <SelectItem value="open">Open</SelectItem>
    <SelectItem value="matched">Matched</SelectItem>
    <SelectItem value="archived">Archived</SelectItem>
  </SelectContent>
</Select>

<Switch defaultChecked aria-label="Notify on match" />
<Checkbox defaultChecked>Group repeated charges</Checkbox>
```

`Input` and `Textarea` take `size` (`"sm"`, `"md"`, or `"lg"`) and `invalid`.
`Field` takes `state="invalid"` and wraps `FieldLabel`, `FieldHint`, and `FieldError`.
`Search` passes its attributes to the inner `<input>`, so `placeholder`, `aria-label`, `value`, and `oninput` go on the component.
`Segmented` takes `label`, `options` (`{ value, label, disabled? }[]`), and either `defaultValue` or `value` with `onValueChange`.
`Select` takes `value`, `defaultValue`, `onValueChange`, `open`, `defaultOpen`, `onOpenChange`, `disabled`, `name`, `required`, and `items`.
`SelectTrigger` takes `appearance` (`"base"`, `"small"`, `"large"`, or `"inline"`; default `"base"`), `invalid`, and `placeholder`.
`SelectItem` takes `value` and `disabled`.
`Switch` and `Checkbox` take `checked`, `defaultChecked`, and `onCheckedChange`, plus `disabled`, `name`, `value`, and `required`.
`Checkbox` renders its children snippet as the label text.

Pass `items` to `Select` so the trigger shows the selected label before the list opens.
Without `items`, the trigger shows the raw value until the list mounts.
Each item in `items` has the same `value` and `label` as its `SelectItem`.

## Overlays

```svelte
<script lang="ts">
  import {
    Button,
    Dialog,
    DialogBody,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    Group,
    Menu,
    MenuCheckboxItem,
    MenuContent,
    MenuGroupLabel,
    MenuItem,
    MenuTrigger,
    NavList,
    Popover,
    PopoverContent,
    PopoverTrigger,
    Row,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Tag,
    Toast,
    ToastProvider,
  } from "@anti-slop-ui/svelte";
</script>

<Menu>
  <MenuTrigger>
    {#snippet child({ props })}
      <Button variant="secondary" {...props}>Line actions</Button>
    {/snippet}
  </MenuTrigger>
  <MenuContent>
    <MenuGroupLabel>Line</MenuGroupLabel>
    <MenuItem>Open invoice</MenuItem>
    <MenuItem>Match to invoice</MenuItem>
    <MenuCheckboxItem defaultChecked>Approve exact matches</MenuCheckboxItem>
  </MenuContent>
</Menu>

<Popover>
  <PopoverTrigger>
    {#snippet child({ props })}
      <Button variant="ghost" {...props}>Vendor: Any</Button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent>
    <p>Type a vendor name to filter the list.</p>
  </PopoverContent>
</Popover>

<Dialog>
  <DialogTrigger>
    {#snippet child({ props })}
      <Button variant="secondary" {...props}>Clear learned names</Button>
    {/snippet}
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Clear learned names?</DialogTitle>
    </DialogHeader>
    <DialogBody>
      <p>Forget all 38 bank names Tally learned. Matching gets less accurate until you confirm them again.</p>
    </DialogBody>
    <DialogFooter>
      <DialogClose>
        {#snippet child({ props })}
          <Button variant="secondary" {...props}>Cancel</Button>
        {/snippet}
      </DialogClose>
      <Button variant="danger">Clear names</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<Tabs defaultValue="review">
  <TabsList label="Statement views">
    <TabsTrigger value="review">Needs review</TabsTrigger>
    <TabsTrigger value="matched">Matched</TabsTrigger>
  </TabsList>
  <TabsContent value="review">
    <p>4 lines need review before the month closes.</p>
  </TabsContent>
  <TabsContent value="matched">
    <p>212 lines matched to open invoices.</p>
  </TabsContent>
</Tabs>

<ToastProvider>
  <Toast variant="success">Approved 212 matches.</Toast>
</ToastProvider>

<Group size="compact">
  <Row>
    <span>Northwind Freight</span>
    <Tag variant="warning">Needs review</Tag>
  </Row>
  <Row>
    <span>Juniper Cleaning Services</span>
    <Tag variant="success">Matched</Tag>
  </Row>
</Group>

<NavList label="Sections">
  <a href="#actions" aria-current="page">Actions</a>
  <a href="#fields">Form fields</a>
  <a href="#queue">Review queue</a>
</NavList>
```

`MenuTrigger`, `PopoverTrigger`, `DialogTrigger`, and `DialogClose` compose with your own element through the `child` snippet.
Render a focusable element such as `<Button {...props}>` inside the snippet, so the trigger adds its attributes and handlers to that element and renders no extra wrapper button.
`MenuContent` and `PopoverContent` take `sideOffset` and layout attributes.
`MenuCheckboxItem` takes `checked`, `defaultChecked`, and `onCheckedChange`.
`DialogContent` renders the dialog overlay and the dialog surface, and closes on Escape and on outside clicks through Bits UI.
`Tabs` takes `value`, `defaultValue`, `onValueChange`, and `orientation`.
`TabsList` takes `label`, which becomes `aria-label`.
`TabsTrigger` and `TabsContent` take `value`.
`Toast` takes `variant` (`"neutral"`, `"info"`, `"success"`, `"warning"`, or `"danger"`), `open`, `defaultOpen`, `onOpenChange`, and `duration`.
`Group` takes `size` (`"default"` or `"compact"`) and wraps `Row` children.
`Row` renders one line and takes a layout `class`.
`NavList` takes `label`, which becomes `aria-label`, and wraps anchor elements.

## Notes

- `class` is for layout only.
  The kit CSS styles controls through their data attributes, so do not restyle controls with your own classes.
- Native attributes pass through to the rendered element.
  For example, `id`, `aria-label`, `aria-describedby`, `disabled`, `name`, and `placeholder` work on `Input`, `Textarea`, and `Search`.
- Svelte props use camelCase: `defaultValue`, `defaultChecked`, `defaultOpen`, `onValueChange`, `onCheckedChange`, `onOpenChange`, and `sideOffset`.
- Uncontrolled components keep local state and render the kit attributes on the server.
  Controlled components take `value` or `checked` with the matching `on*Change` callback.
- The Svelte `Toast` is presentational.
  Bits UI 2.24.3 has no toast primitive, so `ToastProvider` renders a plain `<div data-slot="toast-viewport">` and `Toast` renders a plain `<div data-component="toast">`.
  `Toast` sets `role="alert"` for `warning` and `danger`, and `role="status"` for the other variants.
  It starts no timer and closes only when you stop rendering it or pass `open={false}`.
  `ToastProvider` renders its children in place and adds an empty fixed `<div data-slot="toast-viewport">` overlay at the bottom end of the viewport.
  `Toast` renders in the flow where you place it, so position it with a layout class or your own fixed wrapper.
- `Dialog` has no description component.
  Give `DialogTitle` a short title and keep the body text in `DialogBody`.
- `Switch` renders a `<button role="switch">` and `Checkbox` renders a `<button role="checkbox">`.
  Give each one an accessible name with `aria-label`, a wrapping label, or a `FieldLabel`.
- `Toast` renders a status dot from `variant` and the message from its children snippet.
  The toast surface stays neutral in every variant.
- `IconButton` requires `label`.
  Put one decorative inline SVG inside it and mark the SVG `aria-hidden="true"`.
