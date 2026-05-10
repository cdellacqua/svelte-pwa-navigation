<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { clamp } from '../../../math/index.ts';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';

	let {
		children,
		...forward
	}: {
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();
	const progress = $derived(1 - clamp(ctx.entryIndex - ctx.stackIndex, 0, 1));
	const transform = $derived(
		progress !== 1 ? `translateY(${(1 - progress) * 24}px)` : undefined
	);
</script>

<div
	{...forward}
	class:overlay-surface={true}
	style:opacity={progress}
	style:transform
>
	<div class="overlay-surface__inner">
		{@render children?.()}
	</div>
</div>

<style>
	.overlay-surface {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
		will-change: transform, opacity;
	}

	.overlay-surface__inner {
		position: absolute;
		width: 100%;
		height: 100%;
		min-height: 100%;
		max-height: 100%;
		pointer-events: auto;
	}
</style>