<script lang="ts" module>
	import { clamp } from '../../../math/index.ts';
	import type { PanelSurfaceStyle } from '../../surface-style.ts';

	/** How a stack entry looks at an offset: see `StackEntryCtx.offset`. */
	export type StackSurfaceEffect = (offset: number) => PanelSurfaceStyle;

	/** It slides in from the right. */
	export const stackSlide: StackSurfaceEffect = (offset) => {
		const progress = 1 - clamp(offset, 0, 1);
		return {
			panel: {
				transform:
					progress !== 1
						? `translateX(min(${(1 - progress) * 100}%, ${(1 - progress) * 480}px))`
						: undefined,
				opacity: progress
			},
			backdrop: { opacity: progress }
		};
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';

	let {
		hasBackdrop = false,
		effect = stackSlide,
		children,
		...forward
	}: {
		hasBackdrop?: boolean;
		/** Replaces the default slide. */
		effect?: StackSurfaceEffect;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getStackEntryCtx();
	const style = $derived(effect(ctx.offset));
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
