<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { clamp } from '../../../math/index.ts';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';

	let {
		hasBackdrop = false,
		children,
		...forward
	}: {
		hasBackdrop?: boolean;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getStackEntryCtx();
	let entryProgress = $derived(1 - clamp(ctx.entryIndex - ctx.stackIndex, 0, 1));
	const transform = $derived(
		entryProgress !== 1
			? `translateX(min(${(1 - entryProgress) * 100}%, ${(1 - entryProgress) * 480}px))`
			: undefined
	);
</script>

<div {...forward} class:stack-surface={true}>
	{#if hasBackdrop}
		<div class="stack-surface__backdrop" style:opacity={entryProgress}></div>
	{/if}
	<div
		bind:this={ctx.draggableEl}
		style:transform
		style:opacity={entryProgress}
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
