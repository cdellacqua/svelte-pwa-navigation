<script lang="ts" module>
	import { clamp } from '../../../math/index.ts';
	import type { PanelSurfaceStyle } from '../../surface-style.ts';
	import type { Drag } from '../../stack-base/context.ts';

	export type StackSurfaceEffect = {
		/** How a stack entry looks at an offset: see `StackEntryCtx.offset`. */
		style(offset: number): PanelSurfaceStyle;
		/**
		 * The offset, from 0 to 1, that a swipe back moves the entry to. For the panel to follow the
		 * pointer, it's the offset at which `style` puts the point under the pointer as far as the
		 * pointer has moved: see `Drag`. Defaults to the distance over the panel's width.
		 */
		dragOffset?(drag: Drag): number;
	};

	const STACK_SLIDE_MAX_TRAVEL = 480;

	/** It slides in from the right by its width, up to 480px, and fades in. */
	export const stackSlide: StackSurfaceEffect = {
		style(offset) {
			const progress = 1 - clamp(offset, 0, 1);
			return {
				panel: {
					transform:
						progress !== 1
							? `translateX(calc(${1 - progress} * min(100%, ${STACK_SLIDE_MAX_TRAVEL}px)))`
							: undefined,
					opacity: progress
				},
				backdrop: { opacity: progress }
			};
		},
		dragOffset: ({ distance, size }) => distance / Math.min(size.width, STACK_SLIDE_MAX_TRAVEL)
	};

	/**
	 * It fades in place: the default when the user prefers reduced motion. A swipe back fades it out
	 * over the same distance as `stackSlide`.
	 */
	export const stackFade: StackSurfaceEffect = {
		style(offset) {
			const progress = 1 - clamp(offset, 0, 1);
			return { panel: { opacity: progress }, backdrop: { opacity: progress } };
		},
		dragOffset: stackSlide.dragOffset
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import { reducedMotion } from '$lib/presentation/reduced-motion.svelte.js';

	let {
		hasBackdrop = false,
		// Not `effect`, which would make `$effect` read as a store.
		effect: stackEffect,
		swipeBackZone,
		children,
		...forward
	}: {
		hasBackdrop?: boolean;
		/**
		 * Replaces the default slide. Defaults to `stackSlide`, or to `stackFade` when the user prefers
		 * reduced motion.
		 */
		effect?: StackSurfaceEffect;
		/**
		 * How far from the left edge, in pixels, a swipe back can start. Defaults to anywhere, as in iOS.
		 * Past a narrow strip along the edge, content that scrolls left or takes sideways drags, like
		 * text fields, keeps them. Narrow it for content that drags sideways without scrolling, e.g. a
		 * carousel moved by pointer events.
		 */
		swipeBackZone?: number;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getStackEntryCtx();
	const activeEffect = $derived(stackEffect ?? (reducedMotion.current ? stackFade : stackSlide));
	const style = $derived(activeEffect.style(ctx.offset));
	$effect(() => {
		const dragOffset = activeEffect.dragOffset;
		ctx.dragOffset = dragOffset ? (drag) => dragOffset(drag) : null;

		return () => {
			ctx.dragOffset = null;
		};
	});
	$effect(() => {
		ctx.swipeBackZone = swipeBackZone ?? null;

		return () => {
			ctx.swipeBackZone = null;
		};
	});
</script>

<div {...forward} class:stack-surface={true}>
	{#if hasBackdrop}
		<div
			class="stack-surface__backdrop"
			style:transform={style.backdrop?.transform}
			style:opacity={style.backdrop?.opacity}
		></div>
	{/if}
	<div
		bind:this={ctx.draggableEl}
		style:transform={style.panel?.transform}
		style:opacity={style.panel?.opacity}
		class="stack-surface__inner"
	>
		{@render children?.()}
	</div>
</div>

<style>
	.stack-surface {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
	}

	.stack-surface__backdrop {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		background: rgb(15 23 42 / 0.2);
		will-change: opacity;
	}

	.stack-surface__inner {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		overscroll-behavior-x: none;
		touch-action: pan-y;
		will-change: transform, opacity;
	}
</style>
