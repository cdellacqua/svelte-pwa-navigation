<script module lang="ts">
	const STACK_GESTURE_DECISION_THRESHOLD = 10;
	const STACK_EDGE_HOT_ZONE = 20;
	const STACK_DISMISS_DISTANCE = 120;
	const STACK_DISMISS_VELOCITY = 900;
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
	import { useDraggable } from '$lib/gestures/draggable.svelte.js';
	import { clamp } from '$lib/math/clamp.js';
	import { noop } from '$lib/runtime/noop.js';
	import { makeSpringStore } from '@universal-stores/spring';
	import StackRenderer from '../stack-base/StackRenderer.svelte';
	import type { StackRendererEntry } from '../stack-base/stack-renderer.ts';
	import type { Component } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { StackCtx } from '../stack-base/context.js';

	let {
		entryPoint,
		entryPointProps,
		systemBack = true,
		...forward
	}: {
		entryPoint: Component<T>;
		entryPointProps: T;
		/** Whether Android's back button/gesture pops the top entry, where `CloseWatcher` is supported. Defaults to `true`. */
		systemBack?: boolean;
	} & HTMLAttributes<HTMLDivElement> = $props();

	let entries = $state<Array<StackRendererEntry>>([]);
	let topEntry = $state<StackRendererEntry | null>(null);
	let stackIndex = makeSpringStore(0, {
		stiffness: 512,
		damping: 48,
		precision: 0.01
	});
	let stackRenderer = $state<{ pop: StackCtx['pop'] } | null>(null);

	// How far a swipe moves the top entry to pop it: see `StackSurfaceEffect.travel`.
	function topEntryTravel(): number {
		const width = topEntry?.draggableEl?.offsetWidth ?? 0;
		return Math.max(topEntry?.dragTravel?.(width) ?? width, 1);
	}

	function dragOffset(coords: { x: number }, initialCoords: { x: number }): number {
		return Math.max(0, coords.x - initialCoords.x - STACK_GESTURE_DECISION_THRESHOLD);
	}

	function dragTarget(offset: number): number {
		return clamp(
			entries.length - 1 - offset / topEntryTravel(),
			entries.length - 2,
			entries.length - 1
		);
	}

	function animateSnapBack(): void {
		stackIndex.target$.set(entries.length - 1);
	}

	const { dragging } = useDraggable({
		disabled: () => entries.length <= 1 || !topEntry || !topEntry.dismissible,
		draggableEl: () => topEntry?.draggableEl,
		axis: 'x',
		axisThreshold: STACK_GESTURE_DECISION_THRESHOLD,
		edgeHotZone: { edge: 'left', size: STACK_EDGE_HOT_ZONE },
		filter({ translation }) {
			return translation.x > 0;
		},
		onDragStart() {
			void stackIndex.skip().catch(noop);
		},
		onDragMove({ coords, initialCoords }) {
			stackIndex.target$.set(dragTarget(dragOffset(coords, initialCoords)));
		},
		onDragEnd({ coords, initialCoords, velocity }) {
			const offset = dragOffset(coords, initialCoords);

			if (offset >= STACK_DISMISS_DISTANCE || velocity.x >= STACK_DISMISS_VELOCITY) {
				stackIndex.skip().then(() => {
					stackRenderer?.pop();
				}, noop);
				return;
			}
			stackIndex.skip().then(() => {
				animateSnapBack();
			}, noop);
		}
	});
</script>

<StackRenderer
	bind:this={stackRenderer}
	{...forward}
	{stackIndex}
	dragging={dragging()}
	bind:topEntry
	bind:entries
	{entryPoint}
	{entryPointProps}
	{systemBack}
	keyboardDismissFilter={(e) =>
		e.key === 'ArrowLeft' && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey}
/>
