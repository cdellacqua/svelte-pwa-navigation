<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { clamp } from '../../../math/index.ts';
	import { getStackEntryCtx } from '$lib/presentation/stack-base/context.js';
	import { getOverlayEntryCtx } from '$lib/presentation/overlay/context.js';
	import { useEventListener } from '$lib/svelte-extra/use-event-listener.svelte.js';

	let {
		children,
		inset = '2rem',
		maxWidth = '34rem',
		...forward
	}: {
		children?: Snippet;
		inset?: string;
		maxWidth?: string;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();
	const ctx = getStackEntryCtx();

	const structuralStyle = $derived(
		`--dialog-surface-inset: ${inset}; --dialog-surface-max-width: ${maxWidth};`
	);
	const progress = $derived(1 - clamp(ctx.entryIndex - ctx.stackIndex, 0, 1));
	const transform = $derived(
		progress !== 1
			? `translateY(${(1 - progress) * 18}px) scale(${0.96 + progress * 0.04})`
			: undefined
	);

	const overlayEntryCtx = getOverlayEntryCtx();
	const dismiss = () => overlayEntryCtx.dismiss();

	function consumeScroll(event: Event): void {
		event.preventDefault();
		event.stopPropagation();
	}
	let backdropEl = $state<HTMLElement | null>(null);
	useEventListener(
		() => backdropEl,
		'wheel',
		() => consumeScroll,
		{ passive: false }
	);
	useEventListener(
		() => backdropEl,
		'touchmove',
		() => consumeScroll,
		{ passive: false }
	);
</script>

<div {...forward} class:dialog-surface={true} style={structuralStyle}>
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		bind:this={backdropEl}
		class="dialog-surface__backdrop"
		style:opacity={progress}
		onclick={ctx.dismissible ? dismiss : undefined}
	></div>
	<div class="dialog-surface__frame">
		<div class="dialog-surface__inner" style:opacity={progress} style:transform>
			{@render children?.()}
		</div>
	</div>
</div>

<style>
	.dialog-surface {
		position: absolute;
		inset: 0;
		pointer-events: none;
		contain: layout style paint;
	}

	.dialog-surface__backdrop {
		position: absolute;
		inset: 0;
		pointer-events: auto;
		background: rgb(15 23 42 / 0.2);
		touch-action: none;
		overscroll-behavior: none;
		will-change: opacity;
	}

	/* The keyboard inset already clears the bottom safe area. */
	.dialog-surface__frame {
		position: absolute;
		inset: 0;
		padding: calc(var(--dialog-surface-inset) + env(safe-area-inset-top, 0px))
			calc(var(--dialog-surface-inset) + env(safe-area-inset-right, 0px))
			calc(
				var(--dialog-surface-inset) +
					max(env(safe-area-inset-bottom, 0px), var(--overlay-keyboard-inset, 0px))
			)
			calc(var(--dialog-surface-inset) + env(safe-area-inset-left, 0px));
		display: grid;
		place-items: center;
		pointer-events: none;
	}

	.dialog-surface__inner {
		position: relative;
		width: 100%;
		max-width: var(--dialog-surface-max-width);
		height: 100%;
		max-height: 100%;
		min-height: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
		will-change: transform, opacity;
	}

	.dialog-surface__inner > :global(*) {
		pointer-events: auto;
	}
</style>
