<script lang="ts">
	import { clamp } from '$lib/math/clamp.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getTabEntryCtx } from '../context.js';

	let {
		children,
		...forward
	}: {
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getTabEntryCtx();

	const direction = $derived(Math.sign(ctx.targetTabIndex - ctx.lastTabIndex));
	const travelDistance = $derived(Math.abs(ctx.targetTabIndex - ctx.lastTabIndex));
	const transitionProgress = $derived(
		travelDistance === 0
			? 1
			: clamp(Math.abs(ctx.tabIndex - ctx.lastTabIndex) / travelDistance, 0, 1)
	);
	const isSource = $derived(ctx.entryIndex === ctx.lastTabIndex);
	const isTarget = $derived(ctx.entryIndex === ctx.targetTabIndex);
	const offset = $derived.by(() => {
		if (travelDistance === 0) {
			return clamp(ctx.entryIndex - ctx.targetTabIndex, -1, 1);
		}

		if (isSource) {
			return -direction * transitionProgress;
		}

		if (isTarget) {
			return direction * (1 - transitionProgress);
		}

		return direction > 0 ? -1 : 1;
	});
	const transform = $derived(offset === 0 ? undefined : `translate3d(${100 * offset}%, 0, 0)`);
	const opacity = $derived(isSource || isTarget ? 1 - Math.min(Math.abs(offset) * 0.5, 0.5) : 0);
</script>

<div {...forward} class:tab-surface={true} style:transform style:opacity>
	<div class="tab-surface__inner">
		{@render children?.()}
	</div>
</div>

<style>
	.tab-surface {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
		will-change: transform, opacity;
	}

	.tab-surface__inner {
		position: absolute;
		inset: 0;
		pointer-events: auto;
	}
</style>
