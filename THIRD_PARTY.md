# Third-party notices

anti-slop-ui includes styles, icon paths, font files, and runtime dependencies from other projects.
Each portion stays under its own license.
When you redistribute the kit, keep this file and `fonts/OFL.txt` with it.

## OpenCode

The control styles in `bindings/css/tokens.css` and `bindings/css/primitives.css` are adapted from the OpenCode user interface, `@opencode/ui` version 2.6.4.
The adapted work covers the button, icon button, input, select, menu, switch, checkbox, field, and overlay styles.
The menu item indicator and checkbox indicator use the OpenCode `CheckMark` icon path `M3.53564 8.17857L6.39279 11.75L12.4642 4.25`.
`select.js` and the framework bindings use the same check path.
The original work is available at <https://github.com/sst/opencode>.

The parity harness vendors the OpenCode CSS files it compares against in `tests/parity/opencode/`.
Those files keep their original contents and relative paths.
They stay under the MIT License below, and a copy of the license sits in `tests/parity/opencode/LICENSE`.

```
MIT License

Copyright (c) 2025 opencode

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## IBM Plex fonts

The kit ships these font files under the SIL Open Font License, Version 1.1:

- `bindings/css/fonts/ibm-plex-sans-latin-wght-normal.woff2`
- `bindings/css/fonts/ibm-plex-sans-latin-ext-wght-normal.woff2`
- `bindings/css/fonts/ibm-plex-mono-latin-400-normal.woff2`

The IBM Plex Sans files come from `@fontsource-variable/ibm-plex-sans` 5.3.1 and carry the copyright of IBM Corp. from 2019.
The IBM Plex Mono file comes from `@fontsource/ibm-plex-mono` 5.3.2 and carries the copyright of IBM Corp. from 2017.
The full license text and copyright notices are in `bindings/css/fonts/OFL.txt`.

## Kumo

The files in `systems/kumo/` are adapted from Kumo version 2.22.0, commit `e300bc4e`, by Cloudflare, Inc.
Kumo uses the MIT License, and a copy is in `systems/kumo/LICENSE`.
The original work is available at <https://github.com/cloudflare/kumo>.

The Cloudflare logo in `systems/kumo/demo.html` is a trademark of Cloudflare, Inc.
The MIT License does not cover it.

## Inter font

`systems/kumo/fonts/` holds two Inter font files under the SIL Open Font License, Version 1.1.
They carry the copyright of the Inter Project Authors from 2016.
The full license text is in `systems/kumo/fonts/OFL.txt`.

## Phosphor Icons

The icons in `systems/kumo/` come from Phosphor Icons, by way of `@phosphor-icons/react`.
The original work is available at <https://github.com/phosphor-icons/core>.

```
MIT License

Copyright (c) 2020 Phosphor Icons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Radix UI

`@anti-slop-ui/react` depends on these Radix UI packages under the MIT License:

- `@radix-ui/react-checkbox` 1.4.6
- `@radix-ui/react-dialog` 1.3.6
- `@radix-ui/react-dropdown-menu` 2.3.1
- `@radix-ui/react-popover` 1.4.1
- `@radix-ui/react-select` 2.5.1
- `@radix-ui/react-switch` 1.4.6
- `@radix-ui/react-tabs` 1.2.6
- `@radix-ui/react-toast` 1.3.6

The original work is available at <https://github.com/radix-ui/primitives>.

The React binding ships on Radix UI by choice.
shadcn/ui defaults its project setup to Base UI, and Radix remains supported through `shadcn init -b radix`.
The registry item copies the React binding source and lists the Radix packages above as dependencies.

## Reka UI

`@anti-slop-ui/vue` depends on `reka-ui` 2.12.0 under the MIT License.
The original work is available at <https://github.com/unovue/reka-ui>.

## Bits UI

`@anti-slop-ui/svelte` depends on `bits-ui` 2.24.3 under the MIT License.
The original work is available at <https://github.com/huntabyte/bits-ui>.

## Tailwind CSS

`@anti-slop-ui/tailwind` declares `tailwindcss` `>=4` as a peer dependency and is built and tested with `tailwindcss` 4.3.5 under the MIT License.
The original work is available at <https://github.com/tailwindlabs/tailwindcss>.
