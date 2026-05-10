<script lang="ts">
	import { clamp } from '$lib/math/clamp.js';
	import { getOverlayCtx } from '$lib/presentation/overlay/context.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		children,
		...forward
	}: {
		children: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getOverlayCtx();

	const overlayValue = $derived(clamp(ctx.stackIndex + 1, 0, 1));
	const transform = $derived(overlayValue === 0 ? undefined : `scale(${1 - overlayValue * 0.015})`);
	const opacity = $derived(overlayValue === 0 ? undefined : 1 - overlayValue * 0.08);
</script>

<div
	{...forward}
	class:background-surface={true}
	style:transform
	style:opacity
	inert={ctx.stackIndex !== -1}
>
	{@render children?.()}
</div>

<style>
	.background-surface {
		isolation: isolate;
		will-change: transform, opacity;
		transform-origin: bottom center;
	}
</style>
