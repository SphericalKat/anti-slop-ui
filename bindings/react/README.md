# @anti-slop-ui/react

`@anti-slop-ui/react` holds the anti-slop-ui React components.
It builds on Radix UI primitives and renders the kit's data attributes, so the shared CSS owns all control styling.
You can install it as source files through the shadcn registry or from a local checkout path.

## Install

Both routes target a Vite React TypeScript project.

### Route 1: shadcn registry

Run the shadcn CLI from your project root.
Replace `/path/to/anti-slop-ui` with the path to your checkout:

```sh
npx shadcn@4.24.1 add /path/to/anti-slop-ui/registry/r/anti-slop.json
```

The registry item copies the component source into your project and installs the pinned Radix packages it imports.
The CLI writes the components to `src/components/ui/` and the styles to `src/components/ui/anti-slop/`.
It reads `components.json` for the `@ui` target and the `@/components/ui` alias.
Write `components.json` at the project root:

```json
{
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

Add the `@/*` path to `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}
```

Add the matching alias to `vite.config.ts`:

```ts
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
```

The CLI adds these dependencies to `package.json`:

```json
{
  "@radix-ui/react-checkbox": "1.4.6",
  "@radix-ui/react-dialog": "1.3.6",
  "@radix-ui/react-dropdown-menu": "2.3.1",
  "@radix-ui/react-popover": "1.4.1",
  "@radix-ui/react-select": "2.5.1",
  "@radix-ui/react-switch": "1.4.6",
  "@radix-ui/react-tabs": "1.2.6",
  "@radix-ui/react-toast": "1.3.6"
}
```

### Load the styles

Import the copied stylesheet once from `src/index.css`:

```css
@import "./components/ui/anti-slop/index.css";
```

The stylesheet imports `tokens.css` and `primitives.css` from the same folder.
`tokens.css` embeds the IBM Plex fonts as base64 data URIs, so the registry item needs no binary font files.

Import components from `@/components/ui`:

```tsx
import { Button, Tag } from "@/components/ui";
```

### Route 2: local package path

Add the CSS package, the React package, and the override to `package.json`.
Replace `/abs/path/anti-slop-ui` with the absolute path to your checkout:

```json
{
  "dependencies": {
    "@anti-slop-ui/css": "file:/abs/path/anti-slop-ui/bindings/css",
    "@anti-slop-ui/react": "file:/abs/path/anti-slop-ui/bindings/react"
  },
  "overrides": {
    "@anti-slop-ui/css": "file:/abs/path/anti-slop-ui/bindings/css"
  }
}
```

Run `bun install`.
Bun needs the `overrides` entry because `@anti-slop-ui/react` depends on `@anti-slop-ui/css@0.1.0`.

A local `file:` install links the package files to your checkout.
The checkout has its own React copy, so tell Vite to use one copy of React and React DOM in `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});
```

Import the stylesheet once from `src/main.tsx`:

```tsx
import "@anti-slop-ui/react/styles.css";
```

Import components from `@anti-slop-ui/react`:

```tsx
import { Button, Tag } from "@anti-slop-ui/react";
```

The component examples below import from `@/components/ui`.
For the local package path, import the same names from `@anti-slop-ui/react` instead.

## Set the page attributes

Set the mode, color scheme, and accent on `<html>` in `index.html`:

```html
<html lang="en" data-ui-mode="app" data-color-scheme="light" data-accent="teal">
```

Use `data-color-scheme="light"` or `"dark"`.
Use `data-accent="teal"`, `"green"`, `"plum"`, `"vermilion"`, or `"graphite"`.
The tokens follow these attributes without a rebuild.

## Page styles

The components and stylesheets own control styling.
Set your page width and heading type with kit tokens in `src/index.css`.
For the registry route, keep the stylesheet import at the top:

```css
@import "./components/ui/anti-slop/index.css";

.page {
  max-width: var(--page-max);
  margin: 0 auto;
  padding: var(--space-6) var(--space-5) var(--space-8);
  display: grid;
  gap: var(--space-6);
}

h1,
h2,
p {
  margin: 0;
}

h1 {
  font-size: var(--text-md);
  line-height: var(--leading-md);
  font-weight: var(--weight-title);
}

h2 {
  margin-bottom: var(--space-3);
  font-size: var(--text-base);
  line-height: var(--leading-base);
  font-weight: var(--weight-label);
}

section {
  display: grid;
  gap: var(--space-3);
}

p {
  max-width: var(--measure);
}
```

For the local package path, import `@anti-slop-ui/react/styles.css` in `src/main.tsx` instead of the `@import` line above.

## Actions

```tsx
import { Button, Group, IconButton, Row, StatusDot, Tag } from "@/components/ui";

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="m10 4-4 4 4 4" />
    </svg>
  );
}

export function ActionsExample() {
  return (
    <Group>
      <Row>
        <Button variant="primary">Import statement</Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="ghost">Skip line</Button>
        <Button variant="danger">Discard changes</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button disabled>Unavailable</Button>
      </Row>
      <Row>
        <IconButton label="Back to invoices"><BackIcon /></IconButton>
        <IconButton variant="secondary" size="sm" label="More actions"><BackIcon /></IconButton>
        <IconButton variant="muted" size="lg" label="Open vendor"><BackIcon /></IconButton>
        <Tag>Draft</Tag>
        <Tag variant="info">New</Tag>
        <Tag variant="success">Matched</Tag>
        <Tag variant="warning">Needs review</Tag>
        <Tag variant="danger">Overdue</Tag>
      </Row>
      <Row>
        <StatusDot variant="info" /><span>Info</span>
        <StatusDot variant="success" /><span>Matched</span>
        <StatusDot variant="warning" /><span>Needs review</span>
        <StatusDot variant="danger" /><span>Overdue</span>
      </Row>
    </Group>
  );
}
```

## Forms

```tsx
import {
  Checkbox,
  Field,
  FieldError,
  FieldHint,
  FieldLabel,
  Group,
  Input,
  Row,
  Search,
  Segmented,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Switch,
  Textarea,
} from "@/components/ui";

export function FormsExample() {
  return (
    <Group>
      <Row>
        <Field>
          <FieldLabel htmlFor="vendor">Vendor name</FieldLabel>
          <Input id="vendor" defaultValue="Northwind Freight" placeholder="Northwind Freight" />
          <FieldHint>Use the name printed on the invoice.</FieldHint>
        </Field>
      </Row>
      <Row>
        <Field state="invalid">
          <FieldLabel htmlFor="amount">Amount</FieldLabel>
          <Input id="amount" invalid defaultValue="-5.00" />
          <FieldError>Enter zero or a positive amount.</FieldError>
        </Field>
      </Row>
      <Row>
        <Field>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" rows={2} defaultValue="Reviewed by the accounts team." />
        </Field>
      </Row>
      <Row>
        <Search placeholder="Search vendors" aria-label="Search vendors" />
        <Segmented
          label="Invoice view"
          defaultValue="open"
          options={[
            { value: "open", label: "Open" },
            { value: "matched", label: "Matched" },
            { value: "all", label: "All" },
          ]}
        />
      </Row>
      <Row>
        <Select defaultValue="open">
          <SelectTrigger aria-label="Invoice status" />
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="matched">Matched</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
        <Switch defaultChecked aria-label="Notify on match" />
        <span>Notify me when a statement matches</span>
      </Row>
      <Row>
        <Checkbox defaultChecked>Group repeated charges</Checkbox>
        <Checkbox>Include archived vendors</Checkbox>
      </Row>
    </Group>
  );
}
```

`SelectTrigger` renders the current item label, or `placeholder` when no value is set.
`Segmented` keeps local state with `defaultValue`, or you can pass `value` and `onValueChange`.
`Switch` and `Checkbox` accept `checked`, `defaultChecked`, and `onCheckedChange`.

## Overlays

```tsx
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
} from "@/components/ui";

export function OverlaysExample() {
  return (
    <>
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

      <Group>
        <Row>
          <Menu>
            <MenuTrigger><Button variant="secondary">Actions</Button></MenuTrigger>
            <MenuContent>
              <MenuGroupLabel>Invoice</MenuGroupLabel>
              <MenuItem>Open statement</MenuItem>
              <MenuCheckboxItem defaultChecked>Group repeated charges</MenuCheckboxItem>
              <MenuItem disabled>Archive invoice</MenuItem>
            </MenuContent>
          </Menu>
          <Popover>
            <PopoverTrigger><Button variant="ghost">Vendor details</Button></PopoverTrigger>
            <PopoverContent>
              <p>Northwind Freight bills monthly on the 28th.</p>
            </PopoverContent>
          </Popover>
          <Dialog>
            <DialogTrigger><Button variant="secondary">Confirm import</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import March statement</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <p>Import 42 lines into the review queue. You can undo the import for one hour.</p>
              </DialogBody>
              <DialogFooter>
                <DialogClose><Button variant="ghost">Cancel</Button></DialogClose>
                <DialogClose><Button variant="primary">Import lines</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Row>
      </Group>

      <ToastProvider>
        <Toast variant="success" open>Statement saved to the review queue.</Toast>
      </ToastProvider>

      <Tabs defaultValue="recent">
        <TabsList label="Invoice status">
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>
        <TabsContent value="recent">
          <p>Northwind Freight sent a statement on 18 March.</p>
        </TabsContent>
        <TabsContent value="archived">
          <p>No archived statements for March.</p>
        </TabsContent>
      </Tabs>

      <NavList label="Sections">
        <a href="#actions" aria-current="page">Actions</a>
        <a href="#fields">Form fields</a>
        <a href="#queue">Review queue</a>
      </NavList>
    </>
  );
}
```

`MenuTrigger`, `PopoverTrigger`, `DialogTrigger`, and `DialogClose` compose around their single child element.
Pass a focusable element such as `<Button>` as that child.
`ToastProvider` renders the toast viewport for you.
`Toast` sets `role="alert"` for the `warning` and `danger` variants and `role="status"` for the others.

## Layout classes

`className` is for layout only, such as width, margin, or grid placement.
The components set the kit's data attributes and the shared CSS styles every control.
Do not add utility classes for colors, borders, shadows, or control padding.
