<script lang="ts" module>
	import { clamp } from '../../../math/index.ts';
	import type { PanelSurfaceStyle } from '../../surface-style.ts';

	export type StackSurfaceEffect = {
		/** How a stack entry looks at an offset: see `StackEntryCtx.offset`. */
		style(offset: number): PanelSurfaceStyle;
		/**
		 * How far, in pixels, `style` moves the panel from offset 0 to 1, given the panel's width. A
		 * swipe back moves the entry from 0 to 1 over this distance, so that the panel follows the
		 * pointer. Defaults to the width.
		 */
		travel?(width: number): number;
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
		travel: (width) => Math.min(width, STACK_SLIDE_MAX_TRAVEL)
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';

	let {
		hasBackdrop = false,
		// Not `effect`, which would make `$effect` read as a store.
		effect: stackEffect = stackSlide,
		children,
		...forward
	}: {
		hasBackdrop?: boolean;
		/** Replaces the default slide. */
		effect?: StackSurfaceEffect;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getStackEntryCtx();
	const style = $derived(stackEffect.style(ctx.offset));
	$effect(() => {
		const travel = stackEffect.travel;
		ctx.dragTravel = travel ? (width) => travel(width) : null;

		return () => {
			ctx.dragTravel = null;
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
