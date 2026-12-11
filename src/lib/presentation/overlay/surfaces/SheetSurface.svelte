<script module lang="ts">
	import type { DragEdge } from '../../../gestures/index.ts';
	import { clamp } from '../../../math/index.ts';
	import { EDGE_DIRECTION } from '$lib/presentation/overlay/edge.js';
	import type { PanelSurfaceStyle } from '../../surface-style.ts';
	import type { Drag } from '../../stack-base/context.ts';

	/** A drag of a sheet towards its edge. */
	export type SheetDrag = Drag & {
		/** How much of the host's bottom the on-screen keyboard covers, in pixels. */
		keyboardInset: number;
	};

	export type SheetSurfaceEffect = {
		/** How a sheet attached to `edge` looks at an offset: see `StackEntryCtx.offset`. */
		style(offset: number, edge: DragEdge): PanelSurfaceStyle;
		/**
		 * The offset, from 0 to 1, that a drag towards `edge` moves the sheet to. For the sheet to
		 * follow the pointer, it's the offset at which `style` puts the point under the pointer as far
		 * as the pointer has moved: see `Drag`. Defaults to the distance over how far the sheet is from
		 * having left: its size towards `edge`, plus the keyboard's for a `bottom` sheet.
		 */
		dragOffset?(drag: SheetDrag, edge: DragEdge): number;
	};

	/**
	 * It slides in from its edge over a backdrop that fades in, and tilts back as other sheets cover
	 * it.
	 */
	export const sheetSlide: SheetSurfaceEffect = {
		style(offset, edge) {
			const progress = 1 - clamp(offset, 0, 1);
			const backdrop = { opacity: progress };
			if (offset === 0) {
				return { backdrop };
			}

			const depth = -offset;
			const { axis, sign } = EDGE_DIRECTION[edge];
			// The keyboard inset is included because the keyboard may hide, and stop covering the sheet, while
			// the sheet is still leaving.
			const travel = edge === 'bottom' ? '(100% + var(--overlay-keyboard-inset, 0px))' : '100%';
			const shift = `calc(${sign} * (${1 - progress} * ${travel} - ${depth * 5}px))`;
			// The side opposite to the edge tilts away from the viewer.
			const tilt = sign * depth * 2;

			return {
				panel: {
					transform:
						axis === 'y'
							? `translateZ(${-5 * depth}px) translateY(${shift}) rotateX(${tilt}deg)`
							: `translateZ(${-5 * depth}px) translateX(${shift}) rotateY(${-tilt}deg)`
				},
				backdrop
			};
		}
	};

	/**
	 * It fades in place over a backdrop that fades in: the default when the user prefers reduced
	 * motion. A drag towards its edge fades it out over the same distance as `sheetSlide`.
	 */
	export const sheetFade: SheetSurfaceEffect = {
		style(offset) {
			const progress = 1 - clamp(offset, 0, 1);
			return { panel: { opacity: progress }, backdrop: { opacity: progress } };
		}
	};

	const DEFAULT_RADIUS: Record<DragEdge, string> = {
		bottom: '1rem 1rem 0 0',
		top: '0 0 1rem 1rem',
		left: '0 1rem 1rem 0',
		right: '1rem 0 0 1rem'
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import { getOverlayCtx, getOverlayEntryCtx } from '$lib/presentation/overlay/context.js';
	import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';
	import { reducedMotion } from '$lib/presentation/reduced-motion.svelte.js';

	let {
		children,
		edge = 'bottom',
		inset = '1.5rem',
		maxWidth = '42rem',
		radius,
		size = 'content',
		// Not `effect`, which would make `$effect` read as a store.
		effect: sheetEffect,
		...forward
	}: {
		children?: Snippet;
		/**
		 * The physical side of the host that the sheet is attached to, enters from and is dragged
		 * towards to be dismissed. It may change while the sheet is open. Defaults to `bottom`.
		 */
		edge?: DragEdge;
		/**
		 * The space left around the sheet. `left` and `right` sheets leave it only on the opposite
		 * side: they take up the whole height.
		 */
		inset?: string;
		/** The sheet is at most this wide. `bottom` and `top` sheets are as wide as possible. */
		maxWidth?: string;
		/** Defaults to rounding the corners away from the edge. */
		radius?: string;
		/**
		 * How far the sheet extends from its edge: the height of `bottom` and `top` sheets, the width
		 * of `left` and `right` ones. `content` fits the children; `fill` takes all that's available,
		 * regardless of them.
		 */
		size?: 'content' | 'fill';
		/**
		 * Replaces the default slide. Defaults to `sheetSlide`, or to `sheetFade` when the user prefers
		 * reduced motion.
		 */
		effect?: SheetSurfaceEffect;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();
	const overlayCtx = getOverlayCtx();
	const activeEffect = $derived(sheetEffect ?? (reducedMotion.current ? sheetFade : sheetSlide));
	let surfaceEl = $state<HTMLElement | null>(null);

	const structuralStyle = $derived(
		`--sheet-surface-inset: ${inset}; --sheet-surface-max-width: ${maxWidth}; --sheet-surface-radius: ${radius ?? DEFAULT_RADIUS[edge]};`
	);
	$effect(() => {
		ctx.draggableEl = surfaceEl;

		return () => {
			if (ctx.draggableEl === surfaceEl) {
				ctx.draggableEl = null;
			}
		};
	});
	$effect(() => {
		const dragOffset = activeEffect.dragOffset;
		const currentEdge = edge;
		ctx.dragOffset = dragOffset
			? (drag) => dragOffset({ ...drag, keyboardInset: overlayCtx.keyboardInset }, currentEdge)
			: null;

		return () => {
			ctx.dragOffset = null;
		};
	});
	$effect(() => {
		ctx.dismissEdge = edge;

		return () => {
			ctx.dismissEdge = 'bottom';
		};
	});
	const style = $derived(activeEffect.style(ctx.offset, edge));

	const overlayEntryCtx = getOverlayEntryCtx();
	const dismiss = () => overlayEntryCtx.dismiss();

	function consumeScroll(event: Event): void {
		event.preventDefault();
		event.stopPropagation();
	}
	let backdropEl = $state<HTMLElement | null>(null);
	useEventListener(
		() => backdropEl,
		'wheel',
		() => consumeScroll,
		{ passive: false }
	);
	useEventListener(
		() => backdropEl,
		'touchmove',
		() => consumeScroll,
		{ passive: false }
	);
</script>

<div {...forward} class:sheet-surface={true} style={structuralStyle}>
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={backdropEl}
		class="sheet-surface__backdrop"
		style:transform={style.backdrop?.transform}
		style:opacity={style.backdrop?.opacity}
		onclick={ctx.dismissible ? dismiss : undefined}
	></div>
	<div class="sheet-surface__frame sheet-surface__frame--{edge}">
		<div
			bind:this={surfaceEl}
			class="sheet-surface__inner"
			class:sheet-surface__inner--fill={size === 'fill'}
			style:transform={style.panel?.transform}
			style:opacity={style.panel?.opacity}
		>
			{@render children?.()}
		</div>
	</div>
</div>

<style>
	.sheet-surface {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
	}

	.sheet-surface__backdrop {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		background: rgb(15 23 42 / 0.2);
		touch-action: none;
		overscroll-behavior: none;
		will-change: opacity;
	}

	.sheet-surface__frame {
		position: absolute;
		inset: 0 0 var(--overlay-keyboard-inset, 0px);
		display: grid;
		grid-template-rows: minmax(0, 1fr);
		justify-items: center;
		align-items: end;
		pointer-events: none;
		perspective: 1000px;
		perspective-origin: top;
		/* The keyboard inset already clears whatever the bottom inset is meant to avoid. */
		--sheet-surface-bottom-inset: max(
			0px,
			var(--overlay-bottom-inset, env(safe-area-inset-bottom, 0px)) -
				var(--overlay-keyboard-inset, 0px)
		);
	}

	.sheet-surface__inner {
		position: relative;
		min-width: 0;
		width: min(var(--sheet-surface-max-width), calc(100% - var(--sheet-surface-inset)));
		min-height: 0;
		max-height: calc(100% - var(--sheet-surface-inset) - env(safe-area-inset-top, 0px));
		border-radius: var(--sheet-surface-radius);
		pointer-events: auto;
		overflow: hidden;
		will-change: transform;
		transform-origin: bottom center;
		display: grid;
		grid-template-rows: minmax(0, 1fr);
		padding: 0px env(safe-area-inset-right, 0px) var(--sheet-surface-bottom-inset)
			env(safe-area-inset-left, 0px);
	}

	.sheet-surface__inner--fill {
		height: calc(100% - var(--sheet-surface-inset) - env(safe-area-inset-top, 0px));
	}

	.sheet-surface__frame--top {
		align-items: start;
		perspective-origin: bottom;
	}

	.sheet-surface__frame--top > .sheet-surface__inner {
		max-height: calc(100% - var(--sheet-surface-inset) - var(--sheet-surface-bottom-inset));
		transform-origin: top center;
		padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) 0px
			env(safe-area-inset-left, 0px);
	}

	.sheet-surface__frame--top > .sheet-surface__inner--fill {
		height: 100%;
	}

	.sheet-surface__frame--left,
	.sheet-surface__frame--right {
		grid-template-columns: minmax(0, 1fr);
	}

	.sheet-surface__frame--left {
		justify-items: left;
		--sheet-surface-available-width: min(
			var(--sheet-surface-max-width),
			calc(100% - var(--sheet-surface-inset) - env(safe-area-inset-right, 0px))
		);
		perspective-origin: right;
	}

	.sheet-surface__frame--right {
		justify-items: right;
		--sheet-surface-available-width: min(
			var(--sheet-surface-max-width),
			calc(100% - var(--sheet-surface-inset) - env(safe-area-inset-left, 0px))
		);
		perspective-origin: left;
	}

	.sheet-surface__frame--left > .sheet-surface__inner,
	.sheet-surface__frame--right > .sheet-surface__inner {
		box-sizing: border-box;
		width: fit-content;
		max-width: var(--sheet-surface-available-width);
		height: 100%;
		max-height: none;
	}

	.sheet-surface__frame--left > .sheet-surface__inner--fill,
	.sheet-surface__frame--right > .sheet-surface__inner--fill {
		width: var(--sheet-surface-available-width);
	}

	.sheet-surface__frame--left > .sheet-surface__inner {
		transform-origin: center left;
		padding: env(safe-area-inset-top, 0px) 0px var(--sheet-surface-bottom-inset)
			env(safe-area-inset-left, 0px);
	}

	.sheet-surface__frame--right > .sheet-surface__inner {
		transform-origin: center right;
		padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
			var(--sheet-surface-bottom-inset) 0px;
	}
</style>
