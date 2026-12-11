<script lang="ts" module>
	import { clamp } from '$lib/math/clamp.js';
	import type { SurfaceStyle } from '../../surface-style.ts';

	export type BackgroundSurfaceEffect = {
		/**
		 * How what's behind the overlays looks at an offset: 0 with no overlay, -1 behind one, -2
		 * behind two...
		 */
		style(offset: number): SurfaceStyle;
	};

	/** It shrinks and dims a little behind overlays. */
	export const backgroundRecede: BackgroundSurfaceEffect = {
		style(offset) {
			const covered = clamp(-offset, 0, 1);
			return covered === 0
				? {}
				: { transform: `scale(${1 - covered * 0.015})`, opacity: 1 - covered * 0.08 };
		}
	};
</script>

<script lang="ts">
	import { getOverlayCtx } from '$lib/presentation/overlay/context.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		effect = backgroundRecede,
		children,
		...forward
	}: {
		/** Replaces the default shrinking and dimming. */
		effect?: BackgroundSurfaceEffect;
		children: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getOverlayCtx();

	// The overlays' index is -1 when there are none.
	const style = $derived(effect.style(-(ctx.stackIndex + 1)));
</script>

<div
	{...forward}
	class:background-surface={true}
	style:transform={style.transform}
	style:opacity={style.opacity}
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
