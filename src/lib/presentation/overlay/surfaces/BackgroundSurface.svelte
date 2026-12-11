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

	/** It dims a little behind overlays, without shrinking: the default when the user prefers reduced motion. */
	export const backgroundDim: BackgroundSurfaceEffect = {
		style(offset) {
			const covered = clamp(-offset, 0, 1);
			return covered === 0 ? {} : { opacity: 1 - covered * 0.08 };
		}
	};
</script>

<script lang="ts">
	import { getOverlayCtx } from '$lib/presentation/overlay/context.js';
	import { reducedMotion } from '$lib/presentation/reduced-motion.svelte.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		effect,
		children,
		...forward
	}: {
		/**
		 * Replaces the default shrinking and dimming. Defaults to `backgroundRecede`, or to
		 * `backgroundDim` when the user prefers reduced motion.
		 */
		effect?: BackgroundSurfaceEffect;
		children: Snippet;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	const ctx = getOverlayCtx();

	// The overlays' index is -1 when there are none.
	const activeEffect = $derived(
		effect ?? (reducedMotion.current ? backgroundDim : backgroundRecede)
	);
	const style = $derived(activeEffect.style(-(ctx.stackIndex + 1)));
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
