<script lang="ts" module>
	import type { SurfaceStyle } from '../../surface-style.ts';

	/** How a tab looks at an offset: see `TabEntryCtx.offset`. */
	export type TabSurfaceEffect = (offset: number) => SurfaceStyle;

	/** It slides by a whole screen. A tab a whole screen away is out of sight. */
	export const tabSlide: TabSurfaceEffect = (offset) => ({
		transform: offset === 0 ? undefined : `translate3d(${100 * offset}%, 0, 0)`,
		opacity: Math.abs(offset) >= 1 ? 0 : 1 - Math.abs(offset) * 0.5
	});
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getTabEntryCtx } from '../context.js';

	let {
		effect = tabSlide,
		children,
		...forward
	}: {
		/** Replaces the default slide, e.g. with a short shift and a fade. */
		effect?: TabSurfaceEffect;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getTabEntryCtx();
	const style = $derived(effect(ctx.offset));
</script>

<div
	{...forward}
	class:tab-surface={true}
	style:transform={style.transform}
	style:opacity={style.opacity}
>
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
