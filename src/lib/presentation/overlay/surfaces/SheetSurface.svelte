<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { clamp } from '../../../math/index.ts';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import { getOverlayEntryCtx } from '$lib/presentation/overlay/context.js';
	import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';

	let {
		children,
		inset = '1.5rem',
		maxWidth = '42rem',
		radius = '1rem 1rem 0 0',
		size = 'content',
		...forward
	}: {
		children?: Snippet;
		inset?: string;
		maxWidth?: string;
		radius?: string;
		/** `content` fits the children; `fill` takes all the available height regardless of them. */
		size?: 'content' | 'fill';
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();
	let surfaceEl = $state<HTMLElement | null>(null);

	const structuralStyle = $derived(
		`--sheet-surface-inset: ${inset}; --sheet-surface-max-width: ${maxWidth}; --sheet-surface-radius: ${radius};`
	);
	$effect(() => {
		ctx.draggableEl = surfaceEl;

		return () => {
			if (ctx.draggableEl === surfaceEl) {
				ctx.draggableEl = null;
			}
		};
	});
	const depthRatio = $derived(ctx.stackIndex - ctx.entryIndex);
	const progress = $derived(1 - clamp(-depthRatio, 0, 1));
	// The keyboard inset is included because the keyboard may hide, and stop covering the sheet, while
	// the sheet is still leaving.
	const transform = $derived(
		depthRatio !== 0
			? `translateZ(${-5 * depthRatio}px) 			
					translateY(calc(${1 - progress} * (100% + var(--overlay-keyboard-inset, 0px)) - ${depthRatio * 5}px))
					rotateX(${depthRatio * 2}deg)`
			: undefined
	);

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
	<div class="sheet-surface__frame">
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
		/* The keyboard inset already clears whatever the bottom inset is meant to avoid. */
		padding: 0px env(safe-area-inset-right, 0px)
			max(
				0px,
				var(--overlay-bottom-inset, env(safe-area-inset-bottom, 0px)) -
					var(--overlay-keyboard-inset, 0px)
			)
			env(safe-area-inset-left, 0px);
	}

	.sheet-surface__inner--fill {
		height: calc(100% - var(--sheet-surface-inset) - env(safe-area-inset-top, 0px));
	}
</style>
