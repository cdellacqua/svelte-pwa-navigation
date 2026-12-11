<script module lang="ts">
	const STACK_GESTURE_DECISION_THRESHOLD = 10;
	// Along the edge a swipe goes back even over content that drags sideways.
	const STACK_EDGE_STRIP = 20;
	const STACK_DISMISS_DISTANCE = 120;
	const STACK_DISMISS_VELOCITY = 900;
</script>

<script lang="ts" generics="T extends Record<string, unknown>">
	import { useDraggable, type Vec2D } from '$lib/gestures/draggable.svelte.js';
	import { clamp } from '$lib/math/clamp.js';
	import { noop } from '$lib/runtime/noop.js';
	import { makeSpringStore } from '@universal-stores/spring';
	import StackRenderer from '../stack-base/StackRenderer.svelte';
	import type { StackRendererEntry } from '../stack-base/stack-renderer.ts';
	import type { Component } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Drag, StackCtx } from '../stack-base/context.js';
	import { canDragTowards } from '../drag-room.ts';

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

	// Where the pointer landed on the top entry, measured once the swipe is under way.
	let grab: Vec2D | null = null;

	function dragDistance(coords: Vec2D, initialCoords: Vec2D): number {
		return Math.max(0, coords.x - initialCoords.x - STACK_GESTURE_DECISION_THRESHOLD);
	}

	function measureDrag(coords: Vec2D, initialCoords: Vec2D): Drag {
		const el = topEntry?.draggableEl;
		if (!grab) {
			const rect = el?.getBoundingClientRect();
			grab = { x: initialCoords.x - (rect?.left ?? 0), y: initialCoords.y - (rect?.top ?? 0) };
		}
		return {
			distance: dragDistance(coords, initialCoords),
			grab,
			size: { width: el?.offsetWidth ?? 0, height: el?.offsetHeight ?? 0 }
		};
	}

	// See `StackSurfaceEffect.dragOffset`.
	function dragTarget(drag: Drag): number {
		const offset = topEntry?.dragOffset?.(drag) ?? drag.distance / Math.max(drag.size.width, 1);
		return entries.length - 1 - clamp(Number.isFinite(offset) ? offset : 0, 0, 1);
	}

	function animateSnapBack(): void {
		stackIndex.target$.set(entries.length - 1);
	}

	const { dragging } = useDraggable({
		disabled: () => entries.length <= 1 || !topEntry || !topEntry.dismissible,
		draggableEl: () => topEntry?.draggableEl,
		axis: 'x',
		axisThreshold: STACK_GESTURE_DECISION_THRESHOLD,
		edgeHotZone: () => ({ edge: 'left', size: topEntry?.swipeBackZone ?? Infinity }),
		filter({ translation, initialCoords, initialTarget }) {
			if (translation.x <= 0) {
				return false;
			}
			// The strip along the edge is the swipe's alone, past it the content comes first.
			const el = topEntry?.draggableEl ?? null;
			const left = el?.getBoundingClientRect().left ?? 0;
			return (
				initialCoords.x <= left + STACK_EDGE_STRIP || canDragTowards(el, 'right', initialTarget)
			);
		},
		onDragStart() {
			grab = null;
			void stackIndex.skip().catch(noop);
		},
		onDragMove({ coords, initialCoords }) {
			stackIndex.target$.set(dragTarget(measureDrag(coords, initialCoords)));
		},
		onDragEnd({ coords, initialCoords, velocity }) {
			const offset = dragDistance(coords, initialCoords);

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
