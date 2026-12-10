# svelte-pwa-navigation

A library that brings App-like navigation to PWAs and Web Apps.

This package provides routers that emulate Sheets, Dialogs, Tabs and Stack-based navigation.

[NPM Package](https://www.npmjs.com/package/svelte-pwa-navigation)

`npm install svelte-pwa-navigation`

[Documentation](https://github.com/cdellacqua/svelte-pwa-navigation/blob/main/docs/README.md)

## Quick start

Recommended viewport meta tag for your web application:

```html
<meta
	name="viewport"
	content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
/>
```

Checkout the mixed demo for an example showcasing the capabilities of this library!

![Mixed demo](./mixed.gif)

## Sheet edges

Sheets come from the bottom. Pass `edge` to attach them to another side of the host, e.g. to show a
full-height panel in wide windows. It may change while the sheet is open:

```svelte
<SheetSurface edge={wide ? 'right' : 'bottom'} maxWidth={wide ? '28rem' : undefined}>
	...
</SheetSurface>
```

`size` is about how far the sheet extends from its edge, so on the left and right it's the width:
`content` fits the children, and `fill` takes all that's available, both up to `maxWidth`.

## Sheets, dialogs and the on-screen keyboard

Sheets lay out above the on-screen keyboard. By default they fit their content; pass `size="fill"`
to keep the height independent of it, e.g. for a sheet with a search input and a filtered list:

```svelte
<SheetSurface size="fill">...</SheetSurface>
```

Sheets pad their bottom by `env(safe-area-inset-bottom)`. Set `--overlay-bottom-inset` on the
`OverlayHost` or any of its ancestors to use a different length (with a unit: `0px`, not `0`). For
example, if the host is `100lvh` tall and extends behind the browser's bar:

```css
:root {
	--overlay-bottom-inset: calc(env(safe-area-inset-bottom, 0px) + 100lvh - 100dvh);
}
```

While the keyboard is open, the space it takes up is subtracted from this padding.

Dialogs are centered in the space above the keyboard, and are at most as tall as it: a dialog that
may not fit should scroll its content, e.g. with `max-height: 100%; overflow-y: auto`.

## Android back button

In browsers supporting
[`CloseWatcher`](https://developer.mozilla.org/en-US/docs/Web/API/CloseWatcher), Android's back
button and gesture dismiss the topmost sheet or dialog, or pop the current stack, without adding
history entries. Once there is nothing left to close, back regains its default behavior.

Entries with `dismissible: false` ignore back presses, so make sure they offer another way out.

If you already handle back yourself (e.g. with `popstate`), opt out with `systemBack={false}`:

```svelte
<OverlayHost systemBack={false}>...</OverlayHost>
<StackRouter systemBack={false} {entryPoint} {entryPointProps} />
```
