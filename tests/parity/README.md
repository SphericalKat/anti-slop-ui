# Pixel parity harness

The harness screenshots the kit CSS and the vendored OpenCode CSS, then compares the pixels.

## Run it

Run every binding that has an adapter:

```sh
bun run parity
```

Run one binding:

```sh
bun run parity --binding css
```

Filter by component group:

```sh
bun run parity --binding react --group button --group icon-button
```

The runner prints one summary line per binding: `parity <binding>: <total> cases, <passed> passed, <failed> failed, worst mean <x>, worst >8 <y>`.

It prints each failing case with its numbers and exits 1 when a case fails, when a case has no renderer, or when `--binding` has no adapter.

## Add an adapter

Create `bindings/<binding>/parity/<group>.ts` or `.tsx`.

Default-export a `BindingCaseRenderer` from `tests/parity/types.ts`.

`binding` names the framework, for example `"react"`.

`cases` lists the case-name prefixes that the module renders, such as `["button-", "icon-button-"]`.

`render(caseName)` returns the binding markup as `html`, the CSS selector to capture as `target`, and an optional `focus` selector.

Every selected case must match exactly one renderer across the binding's adapter modules.

The runner sets `data-color-scheme` and `data-accent` on `<html>` for both sides.

It applies `--accent` and `--focus` to `<html>` on both sides when the case defines them.

It captures the target box with 6px padding in an 800x300 viewport at device scale factor 2 after a 260ms settle time.

## Interactions

`hover` cases hover the target.

`pressed` button cases hover the target and press the mouse button.

`focus` cases focus the `focus` selector when the render returns one, or the target otherwise.

`rest`, `invalid`, and `disabled` cases use the markup only.

Icon button pressed cases set `data-state="pressed"` in the markup and do not hover.

OpenCode's ghost icon button hover rule is more specific than its pressed rule, so a live hover over a pressed icon button compares two different states.

## Thresholds

A case passes when the mean absolute R, G, B channel difference is at most 0.5 and at most 0.5% of pixels differ by more than 8 in any channel.

The target box width and height must match within 0.01px, and both screenshots must have the same pixel dimensions.

The 12px menu group label box is the only allowed visual deviation from OpenCode.
