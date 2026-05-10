<script module lang="ts">
	const SHEET_GESTURE_DECISION_THRESHOLD = 10;
	const SHEET_SCROLL_TOP_TOLERANCE = 2;
	const SHEET_DISMISS_DISTANCE = 120;
	const SHEET_DISMISS_VELOCITY = 900;
</script>

<script lang="ts">
	import { useDraggable } from '$lib/gestures/draggable.svelte.js';
	import { clamp } from '$lib/math/clamp.js';
	import { noop } from '$lib/runtime/noop.js';
	import { makeSpringStore } from '@universal-stores/spring';
	import type { Component, Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import StackRenderer from '../stack-base/StackRenderer.svelte';
	import type { StackRendererEntry } from '../stack-base/stack-renderer.ts';
	import PresentedOverlay from './PresentedOverlay.svelte';
	import {
		type OverlayCloseOptions,
		type OverlayOptions,
		setOverlayCtx,
		type Dismissible
	} from './context.ts';
	import type { StackCtx } from '../stack-base/context.ts';

	type OverlayRenderState = {
		stackIndex: number;
	};

	let {
		children,
		...forward
	}: {
		children?: Snippet<[OverlayRenderState]>;
	} & Omit<HTMLAttributes<HTMLDivElement>, 'children'> = $props();

	let entries = $state<Array<StackRendererEntry>>([]);
	let topEntry = $state<StackRendererEntry | null>(null);
	let stackIndex = makeSpringStore(-1, {
		stiffness: 512,
		damping: 48,
		precision: 0.01
	});

	let stackRenderer = $state<{
		pop: StackCtx['pop'];
		push: StackCtx['push'];
	}>(null!);

	function topEntryHeight(): number {
		return Math.max(topEntry?.draggableEl?.offsetHeight ?? 0, 1);
	}

	function dragOffset(coords: { y: number }, initialCoords: { y: number }): number {
		return Math.max(0, coords.y - initialCoords.y - SHEET_GESTURE_DECISION_THRESHOLD);
	}

	function dragTarget(offset: number): number {
		return clamp(
			entries.length - 1 - offset / topEntryHeight(),
			entries.length - 2,
			entries.length - 1
		);
	}

	function animateSnapBack(): void {
		stackIndex.target$.set(entries.length - 1);
	}

	setOverlayCtx({
		present<TResult, T extends Record<string, unknown>>(
			component: Component<
				T & {
					done(v: TResult, options?: OverlayCloseOptions): void;
					dismiss(options?: OverlayCloseOptions): void;
				}
			>,
			props: T,
			options?: OverlayOptions
		) {
			return new Promise<Dismissible<TResult>>((resolve) => {
				let didRequestClose = false;

				function closeOnce(
					returnValue?: Dismissible<TResult>,
					closeOptions?: OverlayCloseOptions
				): void {
					if (didRequestClose) {
						return;
					}

					didRequestClose = true;
					stackRenderer.pop(returnValue, closeOptions);
				}

				stackRenderer.push(
					PresentedOverlay<TResult, T>,
					{
						Presented: component,
						props,
						done(value, closeOptions) {
							closeOnce({ kind: 'done', value } satisfies Dismissible<TResult>, closeOptions);
						},
						dismiss(closeOptions) {
							closeOnce(undefined, closeOptions);
						},
						resolve
					},
					{
						animated: options?.animated,
						dismissible: options?.dismissible
					}
				);
			});
		},
		get stackIndex() {
			return $stackIndex;
		}
	});

	const { dragging } = useDraggable({
		disabled: () => !topEntry || !topEntry.dismissible,
		draggableEl: () => topEntry?.draggableEl,
		axis: 'y',
		axisThreshold: SHEET_GESTURE_DECISION_THRESHOLD,
		filter({ translation, initialTarget }) {
			if (translation.y <= 0 || !topEntry || !topEntry?.draggableEl) {
				return false;
			}

			return isSurfaceScrolledToTop(initialTarget);
		},
		onDragStart() {
			void stackIndex.skip().catch(noop);
		},
		onDragMove({ coords, initialCoords }) {
			stackIndex.target$.set(dragTarget(dragOffset(coords, initialCoords)));
		},
		onDragEnd({ coords, initialCoords, velocity }) {
			const offset = dragOffset(coords, initialCoords);

			if (offset >= SHEET_DISMISS_DISTANCE || velocity.y >= SHEET_DISMISS_VELOCITY) {
				stackIndex.skip().then(() => {
					stackRenderer.pop();
				}, noop);
				return;
			}

			stackIndex.skip().then(() => {
				animateSnapBack();
			}, noop);
		}
	});

	function isSurfaceScrolledToTop(initialTarget: EventTarget | null): boolean {
		const surfaceEl = topEntry?.draggableEl ?? null;
		if (!surfaceEl || !(initialTarget instanceof Node) || !surfaceEl.contains(initialTarget)) {
			return false;
		}

		let currentNode: Node | null = initialTarget;
		while (currentNode) {
			if (currentNode instanceof HTMLElement) {
				if (currentNode.scrollTop > SHEET_SCROLL_TOP_TOLERANCE) {
					return false;
				}

				if (currentNode === surfaceEl) {
					return true;
				}
			}

			currentNode = currentNode.parentNode;
		}

		return false;
	}
</script>

{@render children?.({ stackIndex: $stackIndex })}

<div {...forward} class:overlay-host={true}>
	<StackRenderer
		bind:this={stackRenderer}
		{stackIndex}
		dragging={dragging()}
		bind:topEntry
		bind:entries
		keyboardDismissFilter={(event) =>
			event.key === 'Escape' && topEntry != null && topEntry.dismissible}
	/>
</div>

<style>
	.overlay-host {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
</style>
