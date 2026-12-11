<script lang="ts" module>
	import type { SurfaceStyle } from '../../surface-style.ts';

	export type TabSurfaceEffect = {
		/** How a tab looks at an offset: see `TabEntryCtx.offset`. */
		style(offset: number): SurfaceStyle;
	};

	/** It shifts by its width, up to 96px, and cross-fades. */
	export const tabSlide: TabSurfaceEffect = {
		style: (offset) => ({
			transform: offset === 0 ? undefined : `translate3d(calc(${offset} * min(100%, 96px)), 0, 0)`,
			opacity: 1 - Math.min(Math.abs(offset), 1)
		})
	};

	/** It cross-fades in place: the default when the user prefers reduced motion. */
	export const tabFade: TabSurfaceEffect = {
		style: (offset) => ({ opacity: 1 - Math.min(Math.abs(offset), 1) })
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getTabEntryCtx } from '../context.js';
	import { reducedMotion } from '$lib/presentation/reduced-motion.svelte.js';

	let {
		effect,
		children,
		...forward
	}: {
		/**
		 * Replaces the default slide, e.g. with a short shift and a fade. Defaults to `tabSlide`, or to
		 * `tabFade` when the user prefers reduced motion.
		 */
		effect?: TabSurfaceEffect;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getTabEntryCtx();
	const activeEffect = $derived(effect ?? (reducedMotion.current ? tabFade : tabSlide));
	const style = $derived(activeEffect.style(ctx.offset));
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
