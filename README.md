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

## Swiping back

As in iOS, a swipe back can start anywhere on a stack screen. Content that scrolls left or takes
sideways drags, such as text fields, keeps the drag, except in a narrow strip along the left edge.
Content that drags sideways without scrolling, such as a carousel moved by pointer events, can't be
detected: narrow the zone with `swipeBackZone`, in pixels from the left edge:

```svelte
<StackSurface swipeBackZone={20}>...</StackSurface>
```

## Transitions

Every surface animates with an `effect`: an object whose `style` method turns its entry's offset
into styles. Pass your own to replace the default, which is exported to build upon.

The offset is how far an entry is from being the one shown, and can also be read from the entry's
context:

| Surface             | Offset                                                                                                            | `style` returns          | Default            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------ | ------------------ |
| `TabSurface`        | `getTabEntryCtx().offset`: -1 is one screen to the left, 1 one screen to the right                                | `{ transform, opacity }` | `tabSlide`         |
| `StackSurface`      | `getStackEntryCtx().offset`: between 0 and 1 while entering or leaving, below 0 while covered by `n` entries (-n) | `{ panel, backdrop }`    | `stackSlide`       |
| `OverlaySurface`    | as `StackSurface`                                                                                                 | `{ transform, opacity }` | `overlayRise`      |
| `DialogSurface`     | as `StackSurface`                                                                                                 | `{ panel, backdrop }`    | `dialogRise`       |
| `SheetSurface`      | as `StackSurface`; the effect also gets the `edge`                                                                | `{ panel, backdrop }`    | `sheetSlide`       |
| `BackgroundSurface` | 0 with no overlay, -n behind `n` overlays                                                                         | `{ transform, opacity }` | `backgroundRecede` |

For example, tabs that only shift a little and cross-fade, on every screen:

```svelte
<script lang="ts">
	import { TabSurface, type TabSurfaceEffect } from 'svelte-pwa-navigation';

	const shiftAndFade: TabSurfaceEffect = {
		style: (offset) => ({
			transform: `translate3d(${10 * offset}px, 0, 0)`,
			opacity: 1 - Math.abs(offset)
		})
	};
</script>

<TabSurface effect={shiftAndFade}>...</TabSurface>
```

Tabs then overlap during the transition, so fade them out completely. The `/effects` demo goes
further: tabs turn as a cube, screens swing around a corner, a sheet flips up like a page and a
dialog spins in like a newspaper, all with `transform` and `opacity` (see its `effects.ts`). Effects run on every frame
of a transition: keep them cheap, and prefer `transform` and `opacity`, which don't cause a layout.

Screens in a stack and sheets can be dragged away. For the dragged surface to follow the pointer,
its effect's `dragOffset` turns the drag into the offset at which `style` puts the point under the
pointer as far as the pointer has moved. It gets the `distance` the pointer has moved, where it
`grab`bed the surface and the surface's `size` (sheets also get the `keyboardInset` and their
`edge`). By default the offset is the distance over the surface's width, or for a sheet over its
size towards its edge (plus the keyboard's height for a `bottom` sheet), which suits a slide by that
much:

```ts
const shortSlide: StackSurfaceEffect = {
	style: (offset) => ({
		panel: { transform: `translateX(calc(${clamp(offset, 0, 1)} * min(100%, 200px)))` }
	}),
	dragOffset: ({ distance, size }) => distance / Math.min(size.width, 200)
};
```

Effects that don't slide can follow the pointer too: in the `/effects` demo, screens swing around
their bottom-left corner, and `dragOffset` solves for the angle that puts the grabbed point under the
finger.

![Effects demo](./effects.gif)

`stackSlide` moves screens by their width, up to 480px, so they don't cross a whole wide screen.
`tabSlide` shifts tabs by up to 96px and cross-fades them.

### Reduced motion

When the user asks the system for less motion (`prefers-reduced-motion: reduce`), surfaces without
an `effect` fade in place instead: `tabFade`, `stackFade`, `overlayFade`, `dialogFade`, `sheetFade`
and `backgroundDim`, which dims without shrinking. They follow the setting as it changes. Screens
and sheets can still be dragged away: they fade out over the distance they would have slid.

For a setting of the app, set `reducedMotion.override` to `true` or `false`, which wins over the
system's, or back to `null` to follow it again. `reducedMotion.system` is still the system's:

```svelte
<script lang="ts">
	import { reducedMotion } from 'svelte-pwa-navigation';
</script>

<label>
	<input
		type="checkbox"
		checked={reducedMotion.current}
		onchange={(e) => (reducedMotion.override = e.currentTarget.checked)}
	/>
	Reduce motion
</label>
```

The override isn't saved: to keep it between visits, store it and set it again on start.

An `effect` you pass is used whatever the setting. To keep your own effect but tone it down, read
`reducedMotion.current`, which is reactive:

```svelte
<script lang="ts">
	import { StackSurface, reducedMotion, stackFade } from 'svelte-pwa-navigation';
	import { cornerPivot } from './effects.js';
</script>

<StackSurface effect={reducedMotion.current ? stackFade : cornerPivot}>...</StackSurface>
```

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
