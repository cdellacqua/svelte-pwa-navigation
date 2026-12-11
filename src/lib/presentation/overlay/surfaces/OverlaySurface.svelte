<script lang="ts" module>
	import { clamp } from '../../../math/index.ts';
	import type { SurfaceStyle } from '../../surface-style.ts';

	export type OverlaySurfaceEffect = {
		/** How an overlay looks at an offset: see `StackEntryCtx.offset`. */
		style(offset: number): SurfaceStyle;
	};

	/** It rises a little and fades in. */
	export const overlayRise: OverlaySurfaceEffect = {
		style(offset) {
			const progress = 1 - clamp(offset, 0, 1);
			return {
				transform: progress !== 1 ? `translateY(${(1 - progress) * 24}px)` : undefined,
				opacity: progress
			};
		}
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';

	let {
		effect = overlayRise,
		children,
		...forward
	}: {
		/** Replaces the default rise and fade. */
		effect?: OverlaySurfaceEffect;
		children?: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();
	const style = $derived(effect.style(ctx.offset));
</script>

<div
	{...forward}
	class:overlay-surface={true}
	style:transform={style.transform}
	style:opacity={style.opacity}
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
