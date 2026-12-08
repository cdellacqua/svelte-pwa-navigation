<script module lang="ts">
	import type { DragEdge } from '../../../gestures/index.ts';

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
	import { clamp } from '../../../math/index.ts';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import { getOverlayEntryCtx } from '$lib/presentation/overlay/context.js';
	import { EDGE_DIRECTION } from '$lib/presentation/overlay/edge.js';
	import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';

	let {
		children,
		edge = 'bottom',
		inset = '1.5rem',
		maxWidth = '42rem',
		radius,
		size = 'content',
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
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();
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
		ctx.dismissEdge = edge;

		return () => {
			ctx.dismissEdge = 'bottom';
		};
	});
	const depthRatio = $derived(ctx.stackIndex - ctx.entryIndex);
	const progress = $derived(1 - clamp(-depthRatio, 0, 1));
	const transform = $derived.by(() => {
		if (depthRatio === 0) {
			return undefined;
		}

		const { axis, sign } = EDGE_DIRECTION[edge];
		// The keyboard inset is included because the keyboard may hide, and stop covering the sheet, while
		// the sheet is still leaving.
		const travel = edge === 'bottom' ? '(100% + var(--overlay-keyboard-inset, 0px))' : '100%';
		const offset = `calc(${sign} * (${1 - progress} * ${travel} - ${depthRatio * 5}px))`;
		// The side opposite to the edge tilts away from the viewer.
		const tilt = sign * depthRatio * 2;

		return axis === 'y'
			? `translateZ(${-5 * depthRatio}px) translateY(${offset}) rotateX(${tilt}deg)`
			: `translateZ(${-5 * depthRatio}px) translateX(${offset}) rotateY(${-tilt}deg)`;
	});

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
		style:opacity={progress}
		onclick={ctx.dismissible ? dismiss : undefined}
	></div>
	<div class="sheet-surface__frame sheet-surface__frame--{edge}">
		<div
			bind:this={surfaceEl}
			class="sheet-surface__inner"
			class:sheet-surface__inner--fill={size === 'fill'}
			style:transform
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
